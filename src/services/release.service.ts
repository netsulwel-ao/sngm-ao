import { api } from './api'
import type { Release, PaginatedResponse } from '../types'

export async function getReleases(params?: { page?: number; limit?: number }) {
  const { data } = await api.get<PaginatedResponse<Release>>('/morgue/releases', { params })
  return data
}

export async function createRelease(release: Partial<Release>) {
  const { data } = await api.post<Release>('/morgue/releases', release)
  return data
}

export async function authorizeRelease(id: string) {
  const { data } = await api.put(`/morgue/releases/${id}/authorize`)
  return data
}

export async function completeRelease(id: string) {
  const { data } = await api.put(`/morgue/releases/${id}/complete`)
  return data
}

export async function rejectRelease(id: string, reason: string) {
  const { data } = await api.put(`/morgue/releases/${id}/reject`, { reason })
  return data
}

export async function cancelRelease(id: string) {
  const { data } = await api.put(`/morgue/releases/${id}/cancel`)
  return data
}
