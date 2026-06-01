import { api } from './api'
import type { Belonging } from '../types'

export async function getBelongings(bodyId: string) {
  const { data } = await api.get<Belonging[]>(`/morgue/bodies/${bodyId}/belongings`)
  return data
}

export async function createBelonging(bodyId: string, belonging: Partial<Belonging>) {
  const { data } = await api.post<Belonging>(`/morgue/bodies/${bodyId}/belongings`, belonging)
  return data
}

export async function deliverBelonging(id: string, deliveredTo: string) {
  const { data } = await api.put(`/morgue/belongings/${id}/deliver`, { deliveredTo })
  return data
}
