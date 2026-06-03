import { api } from './api'
import type { User, UserRole } from '../types'

interface BackendLoginResponse {
  sucesso: boolean
  mensagem: string
  dados?: {
    token: string
    usuario: {
      id: string
      nome: string
      email: string
      perfil: string
      morgue?: { id: string; nome: string }
      fotoPerfil?: string
    }
  }
  mfaObrigatorio?: boolean
}

interface MFAResponse {
  sucesso: boolean
  mensagem: string
  dados?: {
    secret: string
    qrCode: string
  }
}

const PERFIL_MAP: Record<string, string> = {
  'Administrador': 'admin',
  'Administrador Local': 'admin',
  'Super Admin': 'admin',
  'Recepcionista': 'recepcionista',
  'Técnico': 'tecnico',
  'Técnico de Morgue': 'tecnico',
  'Médico': 'medico',
  'Médico Legista': 'medico',
  'Auditor Nacional': 'auditor',
  'Gestor MINSA': 'gestor_minsa',
  'Gestor Provincial': 'gestor_provincial',
  'Agente SIC': 'agente_sic',
  'Administrador Nacional': 'admin_nacional',
  'Magistrado/Procurador': 'magistrado',
  'Administrativo': 'administrativo',
  'Financeiro': 'financeiro',
  'Polícia': 'policia',
  'Funerária': 'funeraria',
}

function mapPerfil(perfil: string): UserRole {
  return (PERFIL_MAP[perfil] || perfil.toLowerCase()) as UserRole
}

export async function login(email: string, password: string, codigoMFA?: string) {
  const { data } = await api.post<BackendLoginResponse>('/auth/usuario/login', {
    email,
    senha: password,
    codigoMFA,
  })

  if (!data.sucesso) {
    throw new Error(data.mensagem || 'Erro ao fazer login')
  }

  if (data.mfaObrigatorio && !codigoMFA) {
    return {
      sucesso: false,
      mensagem: 'Código MFA obrigatório',
      mfaObrigatorio: true
    }
  }

  return {
    sucesso: true,
    mensagem: data.mensagem,
    dados: {
      token: data.dados!.token,
      usuario: {
        id: data.dados!.usuario.id,
        nome: data.dados!.usuario.nome,
        email: data.dados!.usuario.email,
        perfil: data.dados!.usuario.perfil,
        morgueId: data.dados!.usuario.morgue?.id,
        ativo: true,
        bloqueado: false,
        mfaAtivo: false,
        createdAt: '',
        updatedAt: '',
        username: data.dados!.usuario.email,
        fullName: data.dados!.usuario.nome,
        role: mapPerfil(data.dados!.usuario.perfil),
        active: true,
        lastLogin: new Date().toISOString(),
      } as User,
      usuarioOriginal: data.dados!.usuario
    }
  }
}

export async function logout() {
  try {
    await api.post('/auth/logout')
  } catch (error) {
    console.error('Erro ao fazer logout:', error)
  }
}

export async function gerarQRCodeMFA() {
  const { data } = await api.post<MFAResponse>('/auth/mfa/gerar-qrcode')
  return data
}

export async function ativarMFA(secret: string, codigo: string) {
  const { data } = await api.post('/auth/mfa/ativar', {
    secret,
    codigo
  })
  return data
}

export const authService = {
  login,
  logout,
  gerarQRCodeMFA,
  ativarMFA
}
