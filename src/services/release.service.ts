import { api } from './api'
import type { Release, PaginatedResponse } from '../types'

export async function getReleases(params?: { page?: number; limit?: number }) {
  const { data } = await api.get<PaginatedResponse<Release>>('/guias-saida', { params })
  return data
}

export async function createRelease(release: Partial<Release>) {
  const { data } = await api.post<Release>('/guias-saida', release)
  return data
}

export async function authorizeRelease(id: string) {
  const { data } = await api.put('/guias-saida/' + id + '/authorize')
  return data
}

export async function completeRelease(id: string) {
  const { data } = await api.put('/guias-saida/' + id + '/complete')
  return data
}

export async function rejectRelease(id: string, reason: string) {
  const { data } = await api.put('/guias-saida/' + id + '/reject', { reason })
  return data
}

export async function cancelRelease(id: string) {
  const { data } = await api.put('/guias-saida/' + id + '/cancel')
  return data
}
