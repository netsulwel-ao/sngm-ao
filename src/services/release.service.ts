import { api } from './api'
import type { Release, PaginatedResponse } from '../types'

export async function getReleases(params?: { page?: number; limit?: number }) {
  const { data } = await api.get<{ data: Release[]; pagination?: PaginatedResponse<Release>['pagination'] }>('/guias-saida', { params })
  return {
    data: data.data ?? [],
    total: data.pagination?.total ?? 0,
    page: data.pagination?.page ?? 1,
    limit: data.pagination?.limit ?? 20,
    totalPages: data.pagination?.totalPages ?? 1,
  }
}

export async function getReleaseById(id: string) {
  const { data } = await api.get<{ data: Release & { cadaverId?: string } }>('/guias-saida/' + id)
  const guia = data.data
  return { ...guia, bodyId: guia.bodyId ?? guia.cadaverId }
}

export async function createRelease(release: Partial<Release> & {
  bodyId?: string
  requestedBy?: { name?: string; document?: string; relationship?: string; phone?: string }
}) {
  const { data } = await api.post<{ data: Release; message?: string }>('/guias-saida', {
    cadaverId: release.bodyId ?? (release as { cadaverId?: string }).cadaverId,
    requestedBy: release.requestedBy,
    receptorNome: release.requestedBy?.name,
    receptorBI: release.requestedBy?.document,
    parentesco: release.requestedBy?.relationship,
  })
  return data.data ?? data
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
