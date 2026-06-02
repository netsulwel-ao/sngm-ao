import { api } from './api'
import type { User } from '../types'

interface BackendLoginResponse {
  success: boolean
  accessToken: string
  refreshToken: string
  usuario: {
    id: string
    nome: string
    email: string
    perfil: string
    morgue: { id: string; nome: string } | null
    mfaAtivo: boolean
  }
}

const PERFIL_MAP: Record<string, string> = {
  'Administrador': 'admin',
  'Administrador Local': 'admin',
  'Super Admin': 'admin',
  'Recepcionista': 'recepcionista',
  'Técnico': 'tecnico',
  'Médico': 'medico',
  'Médico Legista': 'medico',
  'Administrativo': 'administrativo',
  'Financeiro': 'financeiro',
  'Polícia': 'policia',
  'Funerária': 'funeraria',
}

function mapPerfil(perfil: string): string {
  return PERFIL_MAP[perfil] || perfil.toLowerCase()
}

export async function login(email: string, password: string) {
  const { data } = await api.post<BackendLoginResponse>('/auth/login', {
    email,
    password,
    frontend: 'morgue',
  })
  return {
    token: data.accessToken,
    user: {
      id: data.usuario.id,
      username: data.usuario.email,
      fullName: data.usuario.nome,
      email: data.usuario.email,
      role: mapPerfil(data.usuario.perfil),
      morgueId: data.usuario.morgue?.id || '',
      active: true,
      lastLogin: new Date().toISOString(),
      createdAt: '',
      updatedAt: '',
    } as User,
  }
}
