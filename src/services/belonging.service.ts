import { api } from './api'
import type { Pertence } from '../types'

export async function getAllPertences(params?: { devolvido?: boolean }) {
  const query = params?.devolvido !== undefined ? `?devolvido=${params.devolvido}` : ''
  const { data } = await api.get<{ data: Pertence[] }>(`/pertences${query}`)
  return data.data
}

export async function getPertencesByCadaver(cadaverId: string) {
  const { data } = await api.get<{ data: Pertence[] }>('/pertences/cadaver/' + cadaverId)
  return data.data
}

export async function createPertence(cadaverId: string, pertences: Partial<Pertence>[]) {
  const { data } = await api.post<{ data: Pertence[] }>('/pertences', { cadaverId, pertences })
  return data.data
}

export async function updatePertence(id: string, pertence: Partial<Pertence>) {
  const { data } = await api.put<{ data: Pertence }>('/pertences/' + id, pertence)
  return data.data
}

export async function devolverPertence(id: string, receptorNome: string, receptorBI: string, assinatura?: string) {
  const { data } = await api.post('/pertences/' + id + '/devolver', { receptorNome, receptorBI, assinatura })
  return data
}
