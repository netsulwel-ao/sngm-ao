import { api } from './api'
import type { Chamber } from '../types'

export async function getChambers(params?: { page?: number; limit?: number }) {
  const { data } = await api.get<Chamber[]>('/morgue/chambers', { params })
  return data
}

export async function getNextCode() {
  const { data } = await api.get<{ code: string }>('/morgue/chambers/next-code')
  return data
}

export async function getChamberById(id: string) {
  const { data } = await api.get<Chamber>(`/morgue/chambers/${id}`)
  return data
}

export async function createChamber(chamber: Partial<Chamber>) {
  const { data } = await api.post<Chamber>('/morgue/chambers', chamber)
  return data
}

export async function updateChamber(id: string, chamber: Partial<Chamber>) {
  const { data } = await api.put<Chamber>(`/morgue/chambers/${id}`, chamber)
  return data
}

export async function updateChamberPosition(chamberId: string, code: string, bodyId?: string) {
  const { data } = await api.put(`/morgue/chambers/${chamberId}/positions/${code}`, { bodyId })
  return data
}
