import { api } from './api'
import type { User } from '../types'

const ROLE_TO_PERFIL: Record<string, string> = {
  'Administrador Local': 'Administrador Local',
  'Administrador Nacional': 'Administrador Nacional',
  'Recepcionista': 'Recepcionista',
  'Técnico de Morgue': 'Técnico de Morgue',
  'Médico Legista': 'Médico Legista',
  'Coordenador': 'Coordenador',
  'Gestor Provincial': 'Gestor Provincial',
  'Auditor': 'Auditor',
}

type ApiUsuario = {
  id: string
  nome: string
  email: string
  perfil: string
  ativo: boolean
  morgueId?: string
  ultimoAcesso?: string
  createdAt: string
  updatedAt?: string
}

function mapUsuario(u: ApiUsuario): User {
  return {
    id: u.id,
    nome: u.nome,
    email: u.email,
    perfil: u.perfil,
    permissoes: [],
    morgueId: u.morgueId,
    ativo: u.ativo,
    bloqueado: false,
    mfaAtivo: false,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt ?? u.createdAt,
    username: u.email,
    fullName: u.nome,
    role: u.perfil,
    active: u.ativo,
    lastLogin: u.ultimoAcesso,
  }
}

export async function getUsers(params?: { page?: number; limit?: number; role?: string; active?: boolean }) {
  console.log('🔵 [USER SERVICE] getUsers() iniciado')
  const apiParams: Record<string, unknown> = {
    page: params?.page,
    limit: params?.limit,
  }
  if (params?.role) apiParams.perfil = ROLE_TO_PERFIL[params.role] ?? params.role
  if (params?.active !== undefined) apiParams.ativo = params.active

  console.log('🌐 [USER SERVICE] Endpoint: GET /usuarios/morgue')
  console.log('📦 [USER SERVICE] Parâmetros API:', apiParams)

  const { data } = await api.get<{ data: ApiUsuario[]; pagination?: { total: number; page: number; limit: number; totalPages: number } }>(
    '/usuarios/morgue',
    { params: apiParams },
  )

  console.log('📥 [USER SERVICE] Resposta bruta da API:', data)
  console.log('📋 [USER SERVICE] data.data é array?', Array.isArray(data.data), '| length:', data.data?.length)
  console.log('📊 [USER SERVICE] Pagination:', data.pagination)

  const mapped = (data.data ?? []).map(mapUsuario)
  console.log('✅ [USER SERVICE] Utilizadores mapeados:', mapped.length)

  return {
    data: mapped,
    total: data.pagination?.total ?? 0,
    page: data.pagination?.page ?? 1,
    limit: data.pagination?.limit ?? 20,
    totalPages: data.pagination?.totalPages ?? 1,
  }
}

export async function createUser(user: Partial<User> & { password: string; username?: string }) {
  const email = (user.email || user.username || '').trim()
  const { data } = await api.post<{ data: ApiUsuario }>('/usuarios/morgue', {
    nome: user.fullName ?? user.nome,
    email,
    username: user.username,
    password: user.password,
    perfil: user.role ? ROLE_TO_PERFIL[user.role] ?? user.perfil : user.perfil,
    morgueId: user.morgueId || undefined,
  })
  return mapUsuario(data.data)
}

export async function updateUser(id: string, user: Partial<User> & { password?: string }) {
  const { data } = await api.put<{ data: ApiUsuario }>(`/usuarios/morgue/${id}`, {
    nome: user.fullName ?? user.nome,
    email: user.email,
    password: user.password,
    perfil: user.role ? ROLE_TO_PERFIL[user.role] ?? user.perfil : user.perfil,
    ativo: user.active ?? user.ativo,
  })
  return mapUsuario(data.data)
}

export async function toggleUserStatus(id: string, currentlyActive: boolean) {
  return updateUser(id, { active: !currentlyActive })
}

export async function resetPassword(id: string) {
  const tempPassword = `Sngm${Math.random().toString(36).slice(2, 10)}!`
  await updateUser(id, { password: tempPassword })
  return { tempPassword }
}

export async function deleteUser(id: string) {
  await updateUser(id, { active: false })
}
