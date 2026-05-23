export const ROLES = ['ADMIN', 'USER', 'PRICING_MANAGER'] as const

export type UserRole = (typeof ROLES)[number]

export type AuthUser = {
  id: number
  name: string
  email: string
  role: UserRole
}

export type AuthResponse = {
  token: string
  id: number
  name: string
  email: string
  role: UserRole
  user?: {
    id: number
    fullName: string
    email: string
    role: UserRole
  }
}

export type LoginRequest = {
  email: string
  password: string
}

export type RegisterRequest = {
  name: string
  fullName?: string
  email: string
  password: string
  age?: number
  gender?: string
  role?: string
}
