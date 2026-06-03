import { api } from './api'
import type { Camara, Chamber } from '../types'

function mapCamaraToChamber(c: Camara): Chamber {
  const positions = (c.gavetas || []).map((g) => ({
    code: g.numero || g.codigoQR,
    status: g.status === 'ocupada' ? 'ocupado' : g.status === 'livre' ? 'livre' : g.status,
    bodyId: g.cadaveres?.[0]?.id,
  }))
  return {
    id: c.id,
    name: c.numero,
    code: c.numero,
    status: c.status,
    capacity: c.gavetas?.length || positions.length,
    temperature: c.temperaturaAtual ?? c.temperaturaIdeal,
    positions,
  }
}

export async function getCamaras(params?: { page?: number; limit?: number }) {
  const { data } = await api.get<{ data: Camara[] }>('/camaras', { params })
  return data.data
}

export async function getNextCode() {
  const { data } = await api.get<{ code: string }>('/camaras/next-code')
  return data
}

export async function getCamaraById(id: string) {
  const { data } = await api.get<Camara>('/camaras/' + id)
  return data
}

export async function createCamara(chamber: Partial<Camara>) {
  const { data } = await api.post<Camara>('/camaras', chamber)
  return data
}

export async function updateCamara(id: string, chamber: Partial<Camara>) {
  const { data } = await api.put<Camara>('/camaras/' + id, chamber)
  return data
}

export async function updateChamberPosition(chamberId: string, code: string, bodyId?: string) {
  const { data } = await api.put('/camaras/' + chamberId + '/positions/' + code, { bodyId })
  return data
}

export async function getChamberById(id: string) {
  return mapCamaraToChamber(await getCamaraById(id))
}

export const updateChamber = updateCamara
export const getChambers = getCamaras
