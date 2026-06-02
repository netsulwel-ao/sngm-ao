import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'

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
    <div className="geometric-bg min-h-screen flex flex-col items-center justify-center p-gutter selection:bg-primary-fixed selection:text-on-primary-fixed">
      <main className="w-full max-w-lg animate-[fadeIn_0.7s_ease-out]">
        <div className="flex flex-col items-center mb-4 text-center">
          <div className="mb-4 p-4 bg-white/10 rounded-full backdrop-blur-sm border border-white/20">
            <div className="w-20 h-20 rounded-full bg-primary-fixed/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-[40px] text-white">shield</span>
            </div>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-white mb-2 tracking-tight">SNGM-AO</h1>
          <p className="font-label-md text-label-md text-primary-fixed-dim uppercase tracking-widest opacity-90">Portal Operacional</p>
        </div>

        <section className="bg-surface-container-lowest rounded-xl clinical-shadow border border-outline-variant overflow-hidden">
          <div className="p-container-padding-desktop flex flex-col gap-6">
            <header className="flex flex-col gap-2">
              <h2 className="font-headline-md text-headline-md text-primary">Início de Sessão</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Autentique-se para aceder ao sistema nacional de gestão de morgues.
              </p>
            </header>

            {error && (
              <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-error-container text-on-error-container font-label-md text-label-sm border border-error/20">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{error}</span>
              </div>
            )}

            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label className="font-label-md text-label-md text-primary block" htmlFor="email">Email</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-outline group-focus-within:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[20px]">mail</span>
                  </div>
                  <input
                    id="email" name="email" type="email" required value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 h-touch-target-min bg-white border border-outline-variant rounded-lg font-body-md focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-outline-variant"
                    placeholder="exemplo@sngm.ao"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="font-label-md text-label-md text-primary block" htmlFor="password">Senha</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-outline group-focus-within:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[20px]">lock</span>
                  </div>
                  <input
                    id="password" name="password" type={showPassword ? 'text' : 'password'} required value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-12 py-3 h-touch-target-min bg-white border border-outline-variant rounded-lg font-body-md focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-outline-variant"
                    placeholder="••••••••"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-outline hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[20px]">{showPassword ? 'visibility' : 'visibility_off'}</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${remember ? 'bg-primary border-primary' : 'border-outline group-hover:border-primary'}`}>
                    {remember && <span className="material-symbols-outlined text-[14px] text-white" style={{fontVariationSettings: "'FILL' 1"}}>check</span>}
                  </div>
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="sr-only" />
                  <span className="font-label-md text-label-md text-on-surface-variant cursor-pointer">Lembrar-me</span>
                </label>
                <a href="#" onClick={(e) => e.preventDefault()} className="font-label-md text-label-md text-primary hover:underline">
                  Esqueceu a senha?
                </a>
              </div>

              <button type="submit" disabled={loading}
                className="w-full h-[56px] bg-primary text-on-primary font-headline-md rounded-lg hover:bg-primary/90 active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>A entrar...</span>
                  </>
                ) : (
                  <>
                    <span>Entrar</span>
                    <span className="material-symbols-outlined">login</span>
                  </>
                )}
              </button>

              <p className="text-center font-label-sm text-label-sm text-on-surface-variant/60">
                Após 3 tentativas falhadas, a conta será bloqueada por 15 minutos
              </p>
            </form>
          </div>

          <div className="px-container-padding-desktop py-4 bg-surface-container-low border-t border-outline-variant flex justify-between items-center">
            <div className="flex items-center gap-2 opacity-60">
              <span className="material-symbols-outlined text-primary text-[18px]">encrypted</span>
              <span className="font-label-sm text-[10px] uppercase tracking-tighter">Conexão Segura SSL</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-status-available animate-pulse" />
              <span className="font-label-sm text-[11px] text-on-surface-variant">Sistema Operacional</span>
            </div>
          </div>
        </section>

        <footer className="mt-12 text-center text-white/60 space-y-2">
          <p className="font-label-sm text-label-sm">
            &copy; 2024 República de Angola - Ministério da Saúde &amp; Justi&ccedil;a.
            <span className="hidden sm:inline mx-2">|</span>
            <br className="sm:hidden" />
            Todos os direitos reservados.
          </p>
          <div className="flex items-center justify-center gap-4 pt-2">
            <div className="h-[1px] w-8 bg-white/20" />
            <p className="font-label-sm text-[11px] text-white/40 italic">
              Desenvolvido por Netulwel Technologies
            </p>
            <div className="h-[1px] w-8 bg-white/20" />
          </div>
        </footer>
      </main>
    </div>
  )
}
