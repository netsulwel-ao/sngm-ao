import { api } from './api'
import type { Block, PaginatedResponse } from '../types'

export async function getBlocks(params?: { page?: number; limit?: number }) {
  const { data } = await api.get<PaginatedResponse<Block>>('/morgue/blocks', { params })
  return {
    ...data,
    total: data.total ?? data.pagination?.total ?? 0,
    page: data.page ?? data.pagination?.page ?? 1,
    limit: data.limit ?? data.pagination?.limit ?? 20,
    totalPages: data.totalPages ?? data.pagination?.totalPages ?? 1,
  }
}

export async function createBlock(block: Partial<Block>) {
  const { data } = await api.post<Block>('/morgue/blocks', block)
  return data
}

export async function unblockBlock(id: string) {
  const { data } = await api.put('/morgue/blocks/' + id + '/unblock')
  return data
}
