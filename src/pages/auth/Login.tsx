import { useState, useRef } from 'react'
import { useAuthStore, decodeToken } from '../../store/authStore'
import { login as loginService } from '../../services/auth.service'

export function Login() {
  const setUser = useAuthStore((s) => s.setUser)
  const setLoading = useAuthStore((s) => s.setLoading)
  const setError = useAuthStore((s) => s.setError)
  const error = useAuthStore((s) => s.error)
  const loading = useAuthStore((s) => s.loading)
  
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showMFA, setShowMFA] = useState(false)
  const [mfaCode, setMfaCode] = useState(['', '', '', '', '', ''])
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log('🔐 [LOGIN FORM] ========================================')
    console.log('🌐 [PORTA] Sistema rodando em:', window.location.port)
    console.log('🌐 [URL COMPLETA]:', window.location.href)
    console.log('📧 [EMAIL]:', username)
    console.log('🔑 [SENHA LENGTH]:', password.length, 'caracteres')
    console.log('🔑 [SENHA]:', password)
    console.log('🛡️ [MFA]:', showMFA ? 'Ativo' : 'Não ativo')
    console.log('=======================================================')
    
    setError(null)
    setLoading(true)
    try {
      const codigo = showMFA ? mfaCode.join('') : undefined
      console.log('📤 [ENVIANDO] Credenciais para API...')
      const result = await loginService(username, password, codigo)
      console.log('📥 [RESPOSTA]:', result)
      
      if (result.sucesso && result.dados) {
        console.log('✅ [SUCESSO] Login bem-sucedido!')
        console.log('👤 [USUÁRIO]:', result.dados.usuario)
        const decoded = decodeToken(result.dados.token)
        const user = {
          ...result.dados.usuario,
          permissoes: decoded.permissoes || result.dados.usuario.permissoes || ['*'],
          perfil: decoded.perfil || result.dados.usuario.perfil || ''
        }
        console.log('👤 [USER COM PERMISSÕES]:', user)
        setUser(user)
        localStorage.setItem('sgm-auth', JSON.stringify({
          token: result.dados.token,
          user
        }))
      } else if (result.mfaObrigatorio) {
        console.log('🔐 [MFA] MFA obrigatório - solicitando código')
        setShowMFA(true)
      }
    } catch (err: any) {
      console.error('❌ [ERRO LOGIN]:', err)
      console.error('❌ [ERRO MENSAGEM]:', err.message)
      console.error('❌ [ERRO RESPONSE]:', err.response?.data)
      setError(err.message || 'Erro ao fazer login')
    } finally {
      setLoading(false)
    }
  }

  const handleBackToLogin = () => {
    setShowMFA(false)
    setMfaCode(['', '', '', '', '', ''])
    setError(null)
  }

  const handleMFAChange = (index: number, value: string) => {
    const newValue = value.replace(/[^0-9]/g, '')
    if (newValue.length <= 1) {
      const newCode = [...mfaCode]
      newCode[index] = newValue
      setMfaCode(newCode)
      if (newValue && index < 5) {
        inputRefs.current[index + 1]?.focus()
      }
    }
  }

  const handleMFAKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !mfaCode[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handleMFAPaste = (index: number, e: React.ClipboardEvent) => {
    const pasteData = e.clipboardData.getData('text').slice(0, 6).split('')
    if (pasteData.length > 0) {
      const newCode = [...mfaCode]
      pasteData.forEach((char, i) => {
        if (index + i < 6) {
          newCode[index + i] = char.replace(/[^0-9]/g, '')
        }
      })
      setMfaCode(newCode)
      const focusIndex = Math.min(index + pasteData.length, 5)
      inputRefs.current[focusIndex]?.focus()
      e.preventDefault()
    }
  }

  return (
    <div className="bg-institutional min-h-screen flex flex-col font-body-md text-on-surface selection:bg-primary-fixed selection:text-on-primary overflow-x-hidden">
      <main className="flex-grow flex items-center justify-center p-4 sm:p-gutter relative z-10">
        <div className="bg-surface-container-lowest w-full max-w-[440px] rounded-xl shadow-2xl overflow-hidden border border-outline-variant/30 flex flex-col items-center mx-auto">
          <div className="w-full pt-8 pb-6 sm:pt-12 sm:pb-8 flex flex-col items-center border-b border-outline-variant/10 px-6 text-center">
            <img alt="SNGM-AO Logo" className="h-24 sm:h-32 w-auto mb-4 sm:mb-6 object-contain" src="https://lh3.googleusercontent.com/aida/ADBb0ug27-ANcHf4q08Oyk8OdjERiqwI-d2xx6M382PoYTYoNEKumi9j6u5zILlS4GE8bKLXw_aA8ihsp7q9LtFBd0W7k5euYMPZnctTPFA4WmTC5r1AFjYgZW9uRZazt8AiAxOJu5kccIauhW9L79nVgo2aODPsWplhsXMDK1IU3W_DTsKACgHqh0ZlkyS7ekvcXyOxt38D3DA7jdCsxvz0g-KWYkRAVnizqiCAOmjHb-EsZcI_CXHf65sh_aVM" />
            <h1 className="font-headline-md text-headline-md sm:text-headline-lg text-primary tracking-tight">SNGM-AO</h1>
            <p className="font-label-sm text-[10px] sm:text-label-sm text-on-surface-variant/70 uppercase tracking-widest mt-1">Soberania e Dignidade</p>
          </div>
          <div className="p-6 sm:p-10 w-full">
            {error && (
              <div className="mb-6 flex items-center gap-3 px-4 py-3 rounded-lg bg-error-container text-on-error-container font-label-md text-label-sm border border-error/20">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{error}</span>
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className={showMFA ? 'hidden-stage' : 'transition-stage space-y-5 sm:space-y-6'}>
                <div className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-primary/80 px-1" htmlFor="username">Usuário ou E-mail Institucional</label>
                    <div className="relative group">
                      <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">person</span>
                      <input
                        id="username" name="username" type="text" required value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full h-11 sm:h-12 pl-12 pr-4 bg-surface rounded-lg border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none font-body-md text-sm sm:text-body-md"
                        placeholder="ex: j.silva@minsa.gv.ao"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-center px-1">
                      <label className="font-label-sm text-label-sm text-primary/80" htmlFor="password">Palavra-passe</label>
                      <a href="#" onClick={(e) => e.preventDefault()} className="font-label-sm text-label-sm text-primary hover:underline">Esqueceu?</a>
                    </div>
                    <div className="relative group">
                      <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">lock</span>
                      <input
                        id="password" name="password" type="password" required value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full h-11 sm:h-12 pl-12 pr-4 bg-surface rounded-lg border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none font-body-md text-sm sm:text-body-md"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                </div>
                <button type="submit" disabled={loading}
                  className="w-full h-12 sm:h-[52px] bg-primary text-on-primary font-headline-md text-sm sm:text-body-md rounded-lg hover:bg-primary-container hover:text-on-primary-container transition-all flex items-center justify-center gap-2 group active:scale-[0.98]">
                  {loading ? (
                    <>
                      <span className="material-symbols-outlined animate-spin">sync</span>
                      <span>A autenticar...</span>
                    </>
                  ) : (
                    <>
                      <span>Entrar</span>
                      <span className="material-symbols-outlined transition-transform group-hover:translate-x-1">arrow_forward</span>
                    </>
                  )}
                </button>
              </div>
              <div className={showMFA ? 'transition-stage space-y-6 sm:space-y-8' : 'hidden-stage'}>
                <div className="text-center">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-primary-fixed text-on-primary-fixed rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="material-symbols-outlined text-[28px] sm:text-[32px]">shield_person</span>
                  </div>
                  <h2 className="font-headline-md text-xl sm:text-headline-md text-primary">Verificação de Segurança</h2>
                  <p className="font-body-md text-sm sm:text-body-md text-on-surface-variant mt-2">Introduza o código de 6 dígitos enviado para o seu dispositivo móvel.</p>
                </div>
                <div className="grid grid-cols-6 gap-2">
                  {mfaCode.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => { inputRefs.current[index] = el }}
                      className="mfa-input w-full h-12 sm:h-14 bg-surface border-2 border-outline-variant rounded-xl text-center text-lg sm:text-headline-md font-bold focus:border-primary outline-none transition-all"
                      inputMode="numeric"
                      maxLength={1}
                      type="text"
                      value={digit}
                      onChange={(e) => handleMFAChange(index, e.target.value)}
                      onKeyDown={(e) => handleMFAKeyDown(index, e)}
                      onPaste={(e) => handleMFAPaste(index, e)}
                    />
                  ))}
                </div>
                <div className="space-y-4">
                  <button type="submit" disabled={loading}
                    className="w-full h-12 sm:h-[52px] bg-primary text-on-primary font-headline-md text-sm sm:text-body-md rounded-lg hover:bg-primary-container transition-all flex items-center justify-center gap-2 active:scale-[0.98]">
                    {loading ? (
                      <>
                        <span className="material-symbols-outlined animate-spin">sync</span>
                        <span>A autenticar...</span>
                      </>
                    ) : (
                      <>
                        <span>Confirmar Identidade</span>
                        <span className="material-symbols-outlined">verified_user</span>
                      </>
                    )}
                  </button>
                  <button type="button" onClick={handleBackToLogin}
                    className="w-full text-on-surface-variant font-label-md text-label-md hover:text-primary transition-colors flex items-center justify-center gap-1">
                    <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                    <span>Voltar ao início</span>
                  </button>
                </div>
                <div className="text-center pt-2">
                  <p className="font-body-md text-sm text-on-surface-variant">Não recebeu o código?</p>
                  <button type="button" className="font-label-md text-label-md text-primary font-bold hover:underline mt-1">Reenviar SMS (0:59)</button>
                </div>
              </div>
            </form>
          </div>
        </div>
        <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
          <div className="absolute top-[-10%] left-[-5%] w-[60%] sm:w-[40%] h-[60%] bg-primary-fixed/10 rounded-full blur-[80px] sm:blur-[100px]" />
          <div className="absolute bottom-[-10%] right-[-5%] w-[60%] sm:w-[40%] h-[60%] bg-sovereign-accent/5 rounded-full blur-[80px] sm:blur-[100px]" />
        </div>
      </main>
      <footer className="w-full py-6 sm:py-8 px-4 sm:px-container-padding-desktop bg-black/20 backdrop-blur-md border-t border-white/5 relative z-20 footer-hide-mobile">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
          <div className="flex flex-col items-center md:items-start order-2 md:order-1">
            <p className="font-label-sm text-[10px] sm:text-label-sm text-white/60">Desenvolvido por</p>
            <p className="font-headline-md text-sm sm:text-body-md text-white font-bold">Netsulwel Technologies</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 sm:gap-gutter order-1 md:order-2">
            <a href="#" onClick={(e) => e.preventDefault()} className="font-label-sm text-[10px] sm:text-label-sm text-white/50 hover:text-white transition-colors">Termos de Utilização</a>
            <a href="#" onClick={(e) => e.preventDefault()} className="font-label-sm text-[10px] sm:text-label-sm text-white/50 hover:text-white transition-colors">Política de Privacidade</a>
            <a href="#" onClick={(e) => e.preventDefault()} className="font-label-sm text-[10px] sm:text-label-sm text-white/50 hover:text-white transition-colors">Conformidade Legal</a>
          </div>
          <div className="flex flex-col items-center md:items-end order-3">
            <p className="font-label-sm text-[10px] sm:text-label-sm text-white/40">© 2024 SNGM-AO. República de Angola.</p>
            <p className="font-label-sm text-[10px] sm:text-label-sm text-white/30">Todos os direitos reservados ao Ministério da Saúde.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}