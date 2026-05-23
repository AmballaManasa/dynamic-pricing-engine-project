import {
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { loginRequest, registerRequest } from '@/api/auth'
import { AuthContext } from '@/context/auth-context'
import type { AuthUser, LoginRequest, RegisterRequest } from '@/types/auth'
import { getHomeRoute } from '@/utils/auth'
import {
  clearAuthStorage,
  getStoredUser,
  getToken,
  persistAuth,
} from '@/utils/authStorage'

function getInitialAuth() {
  const storedToken = getToken()
  const storedUser = getStoredUser()

  if (storedToken && storedUser) {
    return { token: storedToken, user: storedUser }
  }

  return { token: null, user: null }
}

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const initialAuth = getInitialAuth()
  const [user, setUser] = useState<AuthUser | null>(initialAuth.user)
  const [token, setToken] = useState<string | null>(initialAuth.token)

  const login = useCallback(async (payload: LoginRequest) => {
    const response = await loginRequest(payload)
    const userObj = (response.user || response) as any
    const authUser: AuthUser = {
      id: userObj.id,
      name: userObj.fullName || userObj.name || '',
      email: userObj.email,
      role: userObj.role,
    }

    persistAuth(response.token, authUser)
    setToken(response.token)
    setUser(authUser)

    return getHomeRoute(authUser.role)
  }, [])

  const register = useCallback(async (payload: RegisterRequest) => {
    const apiPayload = {
      name: payload.fullName || payload.name,
      fullName: payload.fullName || payload.name,
      email: payload.email,
      password: payload.password,
      gender: payload.gender || undefined,
      age: payload.age || undefined,
      role: payload.role === 'PRICE_MANAGER' ? 'PRICING_MANAGER' : payload.role
    }
    await registerRequest(apiPayload as any)
  }, [])

  const logout = useCallback(() => {
    clearAuthStorage()
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isLoading: false,
      login,
      register,
      logout,
    }),
    [user, token, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
