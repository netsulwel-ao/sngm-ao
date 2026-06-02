import { api } from './api'
import type { Body, PaginatedResponse } from '../types'

export async function getBodies(params?: { page?: number; limit?: number; status?: string; search?: string }) {
  const { data } = await api.get<PaginatedResponse<Body>>('/cadaveres', { params })
  return data
}

export async function getBodyById(id: string) {
  const { data } = await api.get<Body>('/cadaveres/' + id)
  return data
}

export async function createBody(body: Partial<Body>) {
  const { data } = await api.post<Body>('/cadaveres', body)
  return data
}

export async function updateBody(id: string, body: Partial<Body>) {
  const { data } = await api.put<Body>('/cadaveres/' + id, body)
  return data
}

export async function deleteBody(id: string) {
  await api.delete('/cadaveres/' + id)
}
