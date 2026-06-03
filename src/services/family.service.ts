import { api } from './api'
import type { Familiar } from '../types'

export async function getFamiliaresByCadaver(cadaverId: string) {
  const { data } = await api.get<{ data: Familiar[] }>('/familiares/cadaver/' + cadaverId)
  return data.data
}

export async function createFamiliar(familiar: Partial<Familiar>) {
  const { data } = await api.post<{ data: Familiar }>('/familiares', familiar)
  return data.data
}

export async function updateFamiliar(id: string, familiar: Partial<Familiar>) {
  const { data } = await api.put<{ data: Familiar }>('/familiares/' + id, familiar)
  return data.data
}

export async function deleteFamiliar(id: string) {
  await api.delete('/familiares/' + id)
}
