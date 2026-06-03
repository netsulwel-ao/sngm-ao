import { api } from './api'
import type { Autopsy, AutopsyReport, PaginatedResponse } from '../types'

type ApiAutopsy = Autopsy & {
  cadaverId?: string
  dataHoraAgendada?: string
  dataHoraRealizada?: string
  relatorio?: {
    exameExterno?: string
    exameInterno?: string
    causaObitoImediata?: string
    causaObitoBasica?: string
    conclusao?: string
  }
  cadaver?: { id?: string; idUnicoNacional?: string; nome?: string }
}

function mapReport(relatorio?: ApiAutopsy['relatorio']): AutopsyReport | undefined {
  if (!relatorio) return undefined
  return {
    findings: relatorio.exameExterno ?? relatorio.exameInterno,
    causeOfDeath: relatorio.causaObitoImediata ?? relatorio.causaObitoBasica,
    observations: relatorio.exameInterno,
    conclusion: relatorio.conclusao,
  }
}

function mapAutopsy(a: ApiAutopsy): Autopsy {
  const bodyId = a.bodyId ?? a.cadaverId ?? a.cadaver?.id
  return {
    ...a,
    bodyId,
    scheduledDate: a.scheduledDate ?? a.dataHoraAgendada,
    performedDate: a.performedDate ?? a.dataHoraRealizada,
    report: a.report ?? mapReport(a.relatorio),
  }
}

export async function getAutopsies(params?: { page?: number; limit?: number }) {
  const { data } = await api.get<{ data: ApiAutopsy[]; pagination: { total: number; page: number; limit: number; totalPages: number } }>('/autopsias', { params })
  return {
    data: (data.data ?? []).map(mapAutopsy),
    total: data.pagination?.total || 0,
    page: data.pagination?.page || 1,
    limit: data.pagination?.limit || 20,
    totalPages: data.pagination?.totalPages || 1,
  } as PaginatedResponse<Autopsy> & { total: number }
}

export async function getAutopsyById(id: string) {
  const { data } = await api.get<{ data: ApiAutopsy }>('/autopsias/' + id)
  return mapAutopsy(data.data)
}

export async function createAutopsy(autopsy: Partial<Autopsy> & { bodyId?: string; scheduledDate?: string }) {
  const { data } = await api.post<{ data: ApiAutopsy }>('/autopsias', {
    cadaverId: autopsy.bodyId,
    dataHoraAgendada: autopsy.scheduledDate,
    prioridade: (autopsy as { prioridade?: string }).prioridade,
  })
  return mapAutopsy(data.data)
}

export async function updateAutopsy(id: string, autopsy: Partial<Autopsy>) {
  const { data } = await api.put<{ data: ApiAutopsy }>('/autopsias/' + id, autopsy)
  return mapAutopsy(data.data)
}

export async function addAutopsyReport(id: string, report: { findings?: string; causeOfDeath?: string; observations?: string }) {
  const { data } = await api.post('/autopsias/' + id + '/report', report)
  return data
}

export async function addAutopsyAddendum(id: string, addendum: { content: string }) {
  const { data } = await api.post('/autopsias/' + id + '/addendum', addendum)
  return data
}
