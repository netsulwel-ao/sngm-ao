import { api } from './api'
import type { Movement, PaginatedResponse } from '../types'

export async function getMovements(params?: { page?: number; limit?: number }) {
  const { data } = await api.get<PaginatedResponse<Movement>>('/morgue/movements', { params })
  return data
}

export async function createMovement(movement: Partial<Movement>) {
  const { data } = await api.post<Movement>('/morgue/movements', movement)
  return data
}
