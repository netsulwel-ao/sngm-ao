import { api } from './api'
import type { User, PaginatedResponse } from '../types'

export async function getUsers(params?: { page?: number; limit?: number }) {
  const { data } = await api.get<PaginatedResponse<User>>('/morgue/users', { params })
  return data
}

export async function createUser(user: Partial<User> & { password: string }) {
  const { data } = await api.post<User>('/morgue/users', user)
  return data
}

export async function updateUser(id: string, user: Partial<User>) {
  const { data } = await api.put<User>(`/morgue/users/${id}`, user)
  return data
}

export async function toggleUserStatus(id: string) {
  const { data } = await api.put<User>(`/morgue/users/${id}/toggle-status`)
  return data
}

export async function resetPassword(id: string) {
  const { data } = await api.put<{ tempPassword: string }>(`/morgue/users/${id}/reset-password`)
  return data
}

export async function deleteUser(id: string) {
  const { data } = await api.delete(`/morgue/users/${id}`)
  return data
}
