import { api } from './api'
import type { GuiaSaida, PaginatedResponse } from '../types'

// ====== TIPOS ======

export interface VerificacaoLiberacao {
  cadaverId: string
  idUnicoNacional: string
  nome?: string
  statusProcesso: string
  criterios: {
    autopsiaRealizada: boolean
    semBloqueioJudicial: boolean
    familiarRegistado: boolean
    pertencesDevolvidos: boolean
  }
  liberado: boolean
  bloqueadoPor: string[]
}

export interface CreateGuiaSaidaPayload {
  cadaverId: string
  familiarId?: string
  receptorNome: string
  receptorBI?: string
  receptorTelefone?: string
  parentesco?: string
  tipoDestino?: 'sepultamento' | 'cremacao' | 'translado'
  localDestino?: string
  funerariaResponsavel?: string
  veiculoPlaca?: string
  documentosEntregues?: string[]
}

// ====== ENDPOINTS ======

export async function getGuiasSaida(params?: { page?: number; limit?: number }) {
  const { data } = await api.get<{
    success: boolean
    data: GuiaSaida[]
    pagination: PaginatedResponse<GuiaSaida>['pagination']
  }>('/guias-saida', { params })
  return {
    data: data.data ?? [],
    total: data.pagination?.total ?? 0,
    page: data.pagination?.page ?? 1,
    limit: data.pagination?.limit ?? 20,
    totalPages: data.pagination?.totalPages ?? 1,
  }
}

export async function getGuiaSaidaById(id: string) {
  const { data } = await api.get<{ success: boolean; data: GuiaSaida }>('/guias-saida/' + id)
  return ('data' in data ? (data as any).data : data) as GuiaSaida
}

export async function criarGuiaSaida(payload: CreateGuiaSaidaPayload) {
  const { data } = await api.post<{ success: boolean; data: GuiaSaida; message?: string }>('/guias-saida', payload)
  return ('data' in data ? (data as any).data : data) as GuiaSaida
}

export async function verificarLiberacao(cadaverId: string) {
  const { data } = await api.get<{ success: boolean; data: VerificacaoLiberacao }>('/guias-saida/verificar/' + cadaverId)
  return ('data' in data ? (data as any).data : data) as VerificacaoLiberacao
}

// ====== ALIASES (compatibilidade) ======

export const getReleases = getGuiasSaida
export const getReleaseById = getGuiaSaidaById
export const createRelease = criarGuiaSaida

// Endpoints que NÃO existem no backend (stubs para não quebrar imports)
export async function authorizeRelease(_id: string) { throw new Error('Endpoint não disponível') }
export async function completeRelease(_id: string) { throw new Error('Endpoint não disponível') }
export async function rejectRelease(_id: string, _reason: string) { throw new Error('Endpoint não disponível') }
export async function cancelRelease(_id: string) { throw new Error('Endpoint não disponível') }
