import { api } from './api'
import type { Camara, Gaveta } from '../types'

// ====== CÂMARAS ======

export async function getCamaras(params?: { page?: number; limit?: number }) {
  const { data } = await api.get<{ data: Camara[] }>('/camaras', { params })
  return data.data
}

export async function getNextCode() {
  const { data } = await api.get<{ code: string }>('/camaras/next-code')
  return data
}

export async function getCamaraById(id: string) {
  const { data } = await api.get<Camara | { success: boolean; data: Camara }>('/camaras/' + id)
  // Backend retorna { success, data } ou directamente o objecto
  return ('data' in data && 'success' in data ? (data as any).data : data) as Camara
}

export async function createCamara(chamber: Partial<Camara> & { quantidadeGavetas?: number }) {
  const { data } = await api.post<Camara | { success: boolean; data: Camara }>('/camaras', chamber)
  return ('data' in data && 'success' in data ? (data as any).data : data) as Camara
}

export async function updateCamara(id: string, chamber: Partial<Camara>) {
  const { data } = await api.put<Camara | { success: boolean; data: Camara }>('/camaras/' + id, chamber)
  return ('data' in data && 'success' in data ? (data as any).data : data) as Camara
}

// ====== GAVETAS ======

export async function getGavetasByCamara(camaraId: string) {
  const { data } = await api.get<{ data: Gaveta[] }>('/gavetas/camara/' + camaraId)
  return data.data
}

export async function getGavetaById(id: string) {
  const { data } = await api.get<Gaveta | { success: boolean; data: Gaveta }>('/gavetas/' + id)
  return ('data' in data && 'success' in data ? (data as any).data : data) as Gaveta
}

export async function createGaveta(payload: { camaraId: string; numero: string; capacidade?: number }) {
  const { data } = await api.post<Gaveta | { success: boolean; data: Gaveta }>('/gavetas', payload)
  return ('data' in data && 'success' in data ? (data as any).data : data) as Gaveta
}

export async function updateGaveta(id: string, payload: Partial<Gaveta>) {
  const { data } = await api.put<Gaveta | { success: boolean; data: Gaveta }>('/gavetas/' + id, payload)
  return ('data' in data && 'success' in data ? (data as any).data : data) as Gaveta
}

export async function getGavetasDisponiveis(morgueId?: string) {
  const { data } = await api.get<Gaveta[]>('/gavetas/disponiveis', { params: { morgueId } })
  return data
}

// ====== ALOCAÇÃO / LIBERTAÇÃO ======

export async function alocarGaveta(gavetaId: string, cadaverId: string) {
  const { data } = await api.post('/gavetas/' + gavetaId + '/alocar', { cadaverId })
  return data
}

export async function liberarGaveta(gavetaId: string) {
  const { data } = await api.post('/gavetas/' + gavetaId + '/liberar')
  return data
}

// ====== ALIASES (compatibilidade) ======

export const getChamberById = getCamaraById
export const updateChamber = updateCamara
export const getChambers = getCamaras

// Mapeamento legacy (para componentes que ainda usam ChamberPosition)
export async function updateChamberPosition(_chamberId: string, gavetaId: string, cadaverId?: string) {
  if (cadaverId) {
    return alocarGaveta(gavetaId, cadaverId)
  } else {
    return liberarGaveta(gavetaId)
  }
}
