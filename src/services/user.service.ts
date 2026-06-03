import { api } from './api'
import type { User, UserRole } from '../types'

const ROLE_TO_PERFIL: Record<string, string> = {
  admin: 'Administrador Local',
  recepcionista: 'Recepcionista',
  tecnico: 'Técnico de Morgue',
  medico: 'Médico Legista',
  administrativo: 'Administrativo',
  financeiro: 'Financeiro',
  policia: 'Polícia',
  funeraria: 'Funerária',
}

const PERFIL_TO_ROLE: Record<string, UserRole> = {
  'Administrador': 'admin',
  'Administrador Local': 'admin',
  'Administrador Nacional': 'admin_nacional',
  'Recepcionista': 'recepcionista',
  'Técnico': 'tecnico',
  'Técnico de Morgue': 'tecnico',
  'Médico': 'medico',
  'Médico Legista': 'medico',
  'Administrativo': 'administrativo',
  'Financeiro': 'financeiro',
  'Polícia': 'policia',
  'Funerária': 'funeraria',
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
    morgueId: u.morgueId,
    ativo: u.ativo,
    bloqueado: false,
    mfaAtivo: false,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt ?? u.createdAt,
    username: u.email,
    fullName: u.nome,
    role: PERFIL_TO_ROLE[u.perfil] ?? (u.perfil.toLowerCase() as UserRole),
    active: u.ativo,
    lastLogin: u.ultimoAcesso,
  }
}

export async function getUsers(params?: { page?: number; limit?: number; role?: string; active?: boolean }) {
  const apiParams: Record<string, unknown> = {
    page: params?.page,
    limit: params?.limit,
  }
  if (params?.role) apiParams.perfil = ROLE_TO_PERFIL[params.role] ?? params.role
  if (params?.active !== undefined) apiParams.ativo = params.active

  const { data } = await api.get<{ data: ApiUsuario[]; pagination?: { total: number; page: number; limit: number; totalPages: number } }>(
    '/usuarios/morgue',
    { params: apiParams },
  )
  return {
    data: (data.data ?? []).map(mapUsuario),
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
