import apiClient from '@/api/client'

export type UserDTO = {
  id?: number
  name: string
  email: string
  password?: string
  gender: string
  role: 'ADMIN' | 'PRICING_MANAGER' | 'USER'
}

export async function fetchUsers(): Promise<UserDTO[]> {
  const { data } = await apiClient.get<UserDTO[]>('/api/users')
  return data
}

export async function updateUser(id: number, payload: UserDTO): Promise<UserDTO> {
  const { data } = await apiClient.put<UserDTO>(`/api/users/${id}`, payload)
  return data
}

export async function deleteUser(id: number): Promise<void> {
  await apiClient.delete(`/api/users/${id}`)
}
