import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
})

api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('sgm-auth')
  if (stored) {
    const { token } = JSON.parse(stored)
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Flag para evitar múltiplos redirects simultâneos
let isRedirecting = false

// Retry automático em caso de rate limit (429) com backoff exponencial
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const config = err.config
    // Se 429, tenta até 3 vezes com backoff exponencial (1s, 2s, 4s)
    if (err.response?.status === 429 && config) {
      const retryCount = config._retryCount || 0
      if (retryCount < 3) {
        config._retryCount = retryCount + 1
        const delay = Math.pow(2, retryCount) * 1000 // 1s, 2s, 4s
        await new Promise((r) => setTimeout(r, delay))
        return api(config)
      }
    }
    if (err.response?.data?.error) {
      err.message = err.response.data.error
    }
    if ((err.response?.status === 401 || err.response?.status === 403) && !isRedirecting) {
      // 401 no login = credenciais inválidas (não redirect); 403 = sem permissão (não redirect)
      if (err.response?.status === 401 && window.location.pathname !== '/login') {
        isRedirecting = true
        localStorage.removeItem('sgm-auth')
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  },
)
