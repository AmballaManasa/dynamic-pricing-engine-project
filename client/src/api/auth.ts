import apiClient from '@/api/client'
import type { AuthResponse, LoginRequest, RegisterRequest } from '@/types/auth'
import type { AuthUser } from '@/types/auth'

export async function loginRequest(payload: LoginRequest): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/api/auth/login', payload)
  return data
}

export async function registerRequest(payload: RegisterRequest): Promise<AuthUser> {
  const { data } = await apiClient.post<AuthUser>('/api/auth/register', payload)
  return data
}
