import { create } from 'zustand'

type Theme = 'light' | 'dark'

function getInitial(): Theme {
  const stored = localStorage.getItem('sgm-theme') as Theme | null
  if (stored) return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

interface ThemeState {
  theme: Theme
  toggle: () => void
}

export const useThemeStore = create<ThemeState>((set, get) => {
  const initial = getInitial()
  document.documentElement.classList.toggle('dark', initial === 'dark')
  return {
    theme: initial,
    toggle: () => {
      const next = get().theme === 'light' ? 'dark' : 'light'
      document.documentElement.classList.toggle('dark', next === 'dark')
      localStorage.setItem('sgm-theme', next)
      set({ theme: next })
    },
  }
})
