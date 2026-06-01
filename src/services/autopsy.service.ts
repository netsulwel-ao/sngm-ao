import { api } from './api'
import type { Autopsy, PaginatedResponse } from '../types'

export async function getAutopsies(params?: { page?: number; limit?: number }) {
  const { data } = await api.get<PaginatedResponse<Autopsy>>('/morgue/autopsies', { params })
  return data
}

export async function getAutopsyById(id: string) {
  const { data } = await api.get<Autopsy>(`/morgue/autopsies/${id}`)
  return data
}

export async function createAutopsy(autopsy: Partial<Autopsy>) {
  const { data } = await api.post<Autopsy>('/morgue/autopsies', autopsy)
  return data
}

export async function updateAutopsy(id: string, autopsy: Partial<Autopsy>) {
  const { data } = await api.put<Autopsy>(`/morgue/autopsies/${id}`, autopsy)
  return data
}

export async function addAutopsyReport(id: string, report: { findings?: string; causeOfDeath?: string; observations?: string }) {
  const { data } = await api.post(`/morgue/autopsies/${id}/report`, report)
  return data
}

export async function addAutopsyAddendum(id: string, addendum: { content: string }) {
  const { data } = await api.post(`/morgue/autopsies/${id}/addendum`, addendum)
  return data
}
