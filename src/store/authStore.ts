import { create } from 'zustand'
import type { User } from '../types'
import { login as apiLogin } from '../services/auth.service'

const STORAGE_KEY = 'sgm-auth'

function getStored(): { token: string; user: User } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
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

        const authData = { token: res.dados.token, user: res.dados.usuario }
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
