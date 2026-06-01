import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { Icon } from '../../components/common/Icon'

export function Login() {
  const login = useAuthStore((s) => s.login)
  const error = useAuthStore((s) => s.error)
  const loading = useAuthStore((s) => s.loading)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await login(username, password)
    } catch { }
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-100 dark:bg-background-dark">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Icon name="shield" className="text-5xl text-primary mb-2" />
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">SIGEM</h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Sistema de Gestão de Morgue</p>
          <p className="text-xs text-gray-400 mt-1">Autentique-se para aceder ao sistema</p>
        </div>

        {error && (
          <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 rounded relative text-sm" role="alert">
            {error}
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm space-y-4">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <Icon name="user" className="text-xl" />
              </span>
              <input
                id="username" name="username" type="text" required value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="appearance-none relative block w-full pl-10 pr-3 py-2.5 border border-gray-300 dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-800 rounded-lg focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                placeholder="Nome de Usuário"
              />
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <Icon name="lock" className="text-xl" />
              </span>
              <input
                id="password" name="password" type={showPassword ? 'text' : 'password'} required value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none relative block w-full pl-10 pr-10 py-2.5 border border-gray-300 dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-800 rounded-lg focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                placeholder="Senha"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600">
                <Icon name={showPassword ? 'eyeOff' : 'eye'} className="text-xl" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-gray-300 text-primary focus:ring-primary" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Lembrar-me</span>
            </label>
            <a href="#" onClick={(e) => e.preventDefault()} className="text-sm text-primary hover:text-primary/80">
              Esqueceu a senha?
            </a>
          </div>

          <div>
            <button type="submit" disabled={loading}
              className="group relative w-full flex justify-center py-2.5 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-colors">
              {loading ? 'A entrar...' : 'Entrar'}
            </button>
          </div>

          <p className="text-center text-xs text-gray-500 dark:text-gray-400">
            Após 3 tentativas falhadas, a conta será bloqueada por 15 minutos
          </p>
        </form>

        <div className="text-center text-xs text-gray-400">
          <p>SIGEM v1.0.0</p>
          <p className="mt-1">&copy; {new Date().getFullYear()} SGMorgue. Todos os direitos reservados.</p>
        </div>
      </div>
    </div>
  )
}
