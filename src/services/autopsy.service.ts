import { api } from './api'
import type { Autopsy, PaginatedResponse } from '../types'

export async function getAutopsies(params?: { page?: number; limit?: number }) {
  const { data } = await api.get<PaginatedResponse<Autopsy>>('/autopsias', { params })
  return data
}

export async function getAutopsyById(id: string) {
  const { data } = await api.get<Autopsy>('/autopsias/' + id)
  return data
}

export async function createAutopsy(autopsy: Partial<Autopsy>) {
  const { data } = await api.post<Autopsy>('/autopsias', autopsy)
  return data
}

export async function updateAutopsy(id: string, autopsy: Partial<Autopsy>) {
  const { data } = await api.put<Autopsy>('/autopsias/' + id, autopsy)
  return data
}

export async function addAutopsyReport(id: string, report: { findings?: string; causeOfDeath?: string; observations?: string }) {
  const { data } = await api.post('/autopsias/' + id + '/report', report)
  return data
}

export async function addAutopsyAddendum(id: string, addendum: { content: string }) {
  const { data } = await api.post('/autopsias/' + id + '/addendum', addendum)
  return data
}
