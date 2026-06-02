import { api } from './api'
import type { Belonging } from '../types'

export async function getBelongings(bodyId: string) {
  const { data } = await api.get<Belonging[]>('/pertences/cadaver/' + bodyId)
  return data
}

export async function createBelonging(bodyId: string, belonging: Partial<Belonging>) {
  const { data } = await api.post<Belonging>('/pertences/cadaver/' + bodyId, belonging)
  return data
}

export async function deliverBelonging(id: string, deliveredTo: string) {
  const { data } = await api.post('/pertences/' + id + '/devolver', { deliveredTo })
  return data
}
