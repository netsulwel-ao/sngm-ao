import { api } from './api'
import type { Block, PaginatedResponse } from '../types'

export async function getBlocks(params?: { page?: number; limit?: number }) {
  const { data } = await api.get<PaginatedResponse<Block>>('/morgue/blocks', { params })
  return data
}

export async function createBlock(block: Partial<Block>) {
  const { data } = await api.post<Block>('/morgue/blocks', block)
  return data
}

export async function unblockBlock(id: string) {
  const { data } = await api.put('/morgue/blocks/' + id + '/unblock')
  return data
}
