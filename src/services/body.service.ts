import { api } from './api'
import type { Body, BodyIdentification, Cadaver, PaginatedResponse } from '../types'

function mapCadaverToBody(c: Cadaver): Body {
  return {
    id: c.id,
    code: c.idUnicoNacional,
    origin: c.proveniencia,
    entryDate: c.dataHoraEntrada,
    status: c.statusProcesso,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
    identification: {
      identified: c.estadoIdentificacao === 'identificado',
      name: c.nome,
      age: c.idade,
      gender: c.sexo,
      document: c.numeroBI,
    },
  }
}

export async function getCadaveres(params?: { page?: number; limit?: number; statusProcesso?: string; estadoIdentificacao?: string }) {
  const { data } = await api.get<{ data: Cadaver[]; pagination: { total: number; page: number; limit: number; totalPages: number } }>('/cadaveres', { params })
  return {
    data: data.data,
    total: data.pagination?.total || 0,
    page: data.pagination?.page || 1,
    limit: data.pagination?.limit || 20,
    totalPages: data.pagination?.totalPages || 1,
  } as PaginatedResponse<Cadaver>
}

export async function searchCadaveres(query: string) {
  const { data } = await api.get<{ data: Cadaver[] }>('/cadaveres/search', { params: { query } })
  return data.data
}

export async function getCadaverById(id: string) {
  const { data } = await api.get<{ data: Cadaver }>('/cadaveres/' + id)
  return data.data
}

export async function createCadaver(cadaver: Partial<Cadaver>) {
  const { data } = await api.post<{ data: Cadaver }>('/cadaveres', cadaver)
  return data.data
}

export async function updateCadaver(id: string, cadaver: Partial<Cadaver>) {
  const { data } = await api.put<{ data: Cadaver }>('/cadaveres/' + id, cadaver)
  return data.data
}

export async function deleteCadaver(id: string) {
  await api.delete('/cadaveres/' + id)
}

type GetBodiesParams = {
  page?: number
  limit?: number
  status?: string
  origin?: string
  dateFrom?: string
  dateTo?: string
  gender?: string
}

export async function getBodies(params?: GetBodiesParams) {
  const apiParams: Record<string, unknown> = {
    page: params?.page,
    limit: params?.limit,
    origin: params?.origin,
    dateFrom: params?.dateFrom,
    dateTo: params?.dateTo,
    gender: params?.gender,
  }
  if (params?.status) apiParams.statusProcesso = params.status

  const res = await getCadaveres(apiParams as Parameters<typeof getCadaveres>[0])
  return {
    data: res.data.map(mapCadaverToBody),
    total: res.total ?? res.pagination?.total ?? 0,
    page: res.page ?? res.pagination?.page ?? 1,
    limit: res.limit ?? res.pagination?.limit ?? 20,
    totalPages: res.totalPages ?? res.pagination?.totalPages ?? 1,
  }
}

export async function updateBody(id: string, body: Partial<Body> & { identification?: Partial<BodyIdentification> }) {
  const patch: Partial<Cadaver> = {}
  if (body.identification) {
    const identification = body.identification
    if (identification.name !== undefined) patch.nome = identification.name
    if (identification.age !== undefined) patch.idade = identification.age
    if (identification.gender !== undefined) patch.sexo = identification.gender
    if (identification.document !== undefined) patch.numeroBI = identification.document
    if (identification.identified) patch.estadoIdentificacao = 'identificado'
  }
  return mapCadaverToBody(await updateCadaver(id, patch))
}
