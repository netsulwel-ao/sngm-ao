import { api } from './api'
import type { Family } from '../types'

export async function getFamilies(bodyId: string) {
  const { data } = await api.get<Family[]>(`/morgue/bodies/${bodyId}/families`)
  return data
}

export async function createFamily(bodyId: string, family: Partial<Family>) {
  const { data } = await api.post<Family>(`/morgue/bodies/${bodyId}/families`, family)
  return data
}

export async function updateFamily(id: string, family: Partial<Family>) {
  const { data } = await api.put<Family>(`/morgue/families/${id}`, family)
  return data
}

export async function deleteFamily(id: string) {
  await api.delete(`/morgue/families/${id}`)
}
