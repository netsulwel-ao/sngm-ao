import { api } from './api'
import type { Familiar } from '../types'

export async function getAllFamiliares() {
  const { data } = await api.get<{ data: Familiar[] }>('/familiares')
  return data.data
}

export async function getFamiliaresByCadaver(cadaverId: string) {
  const { data } = await api.get<{ data: Familiar[] }>('/familiares/cadaver/' + cadaverId)
  return data.data
}
