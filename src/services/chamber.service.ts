import { api } from './api'
import type { Chamber } from '../types'

export async function getChambers(params?: { page?: number; limit?: number }) {
  const { data } = await api.get<Chamber[]>('/camaras', { params })
  return data
}

export async function getNextCode() {
  const { data } = await api.get<{ code: string }>('/camaras/next-code')
  return data
}

export async function getChamberById(id: string) {
  const { data } = await api.get<Chamber>('/camaras/' + id)
  return data
}

export async function createChamber(chamber: Partial<Chamber>) {
  const { data } = await api.post<Chamber>('/camaras', chamber)
  return data
}

export async function updateChamber(id: string, chamber: Partial<Chamber>) {
  const { data } = await api.put<Chamber>('/camaras/' + id, chamber)
  return data
}

export async function updateChamberPosition(chamberId: string, code: string, bodyId?: string) {
  const { data } = await api.put('/camaras/' + chamberId + '/positions/' + code, { bodyId })
  return data
}
