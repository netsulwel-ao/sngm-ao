import { create } from 'zustand'
import type { User } from '../types'
import { login as apiLogin } from '../services/auth.service'

const STORAGE_KEY = 'sgm-auth'

/**
 * Decodifica token JWT e extrai permissões
 */
export function decodeToken(token: string): { permissoes?: string[]; perfil?: string; exp?: number } {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return {};
  }
}

/**
 * Verifica se o token JWT está expirado
 */
function isTokenExpired(token: string): boolean {
  const decoded = decodeToken(token);
  if (!decoded.exp) return false; // Sem campo exp, assume válido
  return decoded.exp * 1000 < Date.now();
}

function getStored(): { token: string; user: User } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null;
    
    const data = JSON.parse(raw);
    
    // Verifica se o token existe e não está expirado
    if (!data.token || isTokenExpired(data.token)) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    
    // Extrai permissões do token se não estiver no user
    if (data.token && (!data.user.permissoes || data.user.permissoes.length === 0)) {
      const decoded = decodeToken(data.token);
      data.user.permissoes = decoded.permissoes || ['*'];
      data.user.perfil = decoded.perfil || data.user.perfil || '';
    }
    
    return data;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null
  }
}

interface AuthState {
  token: string | null
  user: User | null
  isAuthenticated: boolean
  loading: boolean
  error: string | null
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  setUser: (user: User) => void
}

export const useAuthStore = create<AuthState>((set) => {
  const stored = getStored()
  return {
    token: stored?.token ?? null,
    user: stored?.user ?? null,
    isAuthenticated: !!stored,
    loading: false,
    error: null,

    login: async (username, password) => {
      set({ loading: true, error: null })
      try {
        const res = await apiLogin(username, password)
        if (!res.sucesso || !res.dados) {
          throw new Error(res.mensagem || 'Erro ao iniciar sessao')
        }

        // Extrai permissões do token
        const decoded = decodeToken(res.dados.token);
        const user = {
          ...res.dados.usuario,
          permissoes: decoded.permissoes || res.dados.usuario.permissoes || ['*'],
          perfil: decoded.perfil || res.dados.usuario.perfil || (res.dados.usuario.role as any)?.nome || ''
        };

        const authData = { token: res.dados.token, user };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(authData))
        set({ ...authData, isAuthenticated: true, loading: false })
      } catch (err: any) {
        const msg = err.response?.data?.error || 'Erro de ligação ao servidor'
        set({ loading: false, error: msg })
        throw new Error(msg)
      }
    },

    logout: () => {
      localStorage.removeItem(STORAGE_KEY)
      set({ token: null, user: null, isAuthenticated: false })
    },

    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
    setUser: (user) => set({ user, isAuthenticated: true }),
  }
})
