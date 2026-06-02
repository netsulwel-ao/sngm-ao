import { api } from './api'
import type { User, PaginatedResponse } from '../types'

export async function getUsers(params?: { page?: number; limit?: number }) {
  const { data } = await api.get<PaginatedResponse<User>>('/usuarios/morgue', { params })
  return data
}

export async function createUser(user: Partial<User> & { password: string }) {
  const { data } = await api.post<User>('/usuarios', user)
  return data
}

export async function updateUser(id: string, user: Partial<User>) {
  const { data } = await api.put<User>('/usuarios/' + id, user)
  return data
}

export async function toggleUserStatus(id: string) {
  const { data } = await api.put<User>('/usuarios/' + id + '/toggle-status')
  return data
}

export async function resetPassword(id: string) {
  const { data } = await api.put<{ tempPassword: string }>('/usuarios/' + id + '/reset-password')
  return data
}

export async function deleteUser(id: string) {
  const { data } = await api.delete('/usuarios/' + id)
  return data
}
