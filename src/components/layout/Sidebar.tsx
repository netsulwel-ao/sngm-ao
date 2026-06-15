import { useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getSidebarForUser, type SidebarSection } from '../../config/sidebarConfig'
import { useAuthStore } from '../../store/authStore'
import { normalizeAppPath } from '../../utils/routePaths'
import { Icon } from '../common/Icon'

const SIDEBAR_WIDTH = 'w-72'

interface SidebarProps {
  mobileOpen: boolean
  onMobileClose: () => void
}

export function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  // Sidebar construído dinamicamente a partir das permissões da BD
  const rawPermissions = useAuthStore((s) => s.user?.permissoes)
  const permissions = useMemo(() => rawPermissions || [], [rawPermissions])
  const perfil = user?.perfil
  const sidebarConfig = useMemo(() => getSidebarForUser(permissions, perfil), [permissions, perfil])

  const handleNavigate = (path: string) => {
    navigate(normalizeAppPath(path))
    onMobileClose()
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
    onMobileClose()
  }

  const isActive = (path: string) => {
    const target = normalizeAppPath(path)
    const [targetPath, targetQuery] = target.split('?')
    // Se tem query string, compara pathname + valor exato do param
    if (targetQuery) {
      return location.pathname === targetPath && location.search.includes(targetQuery)
    }
    // Sem query string — só pathname (e não deve matchar rotas que têm query)
    return location.pathname === targetPath && !location.search
  }

  const renderItem = (section: SidebarSection) => (
    <button
      key={section.id}
      type="button"
      onClick={() => section.to && handleNavigate(section.to)}
      className={[
        'flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[13px] transition-all duration-150',
        isActive(section.to || '')
          ? 'bg-surface-container-lowest text-primary font-semibold shadow-lg shadow-black/20'
          : 'text-white/85 hover:bg-white/10 hover:text-white',
      ].join(' ')}
    >
      <span className={`flex w-8 h-8 shrink-0 items-center justify-center rounded-lg ${
        isActive(section.to || '')
          ? 'bg-primary/10'
          : 'bg-white/10'
      }`}>
        <Icon name={section.icon} className="text-lg" />
      </span>
      <span className="min-w-0 flex-1 truncate font-label-md">{section.label}</span>
    </button>
  )

  const drawerContent = (
    <aside className="flex h-full min-h-0 flex-col overflow-hidden bg-primary-container">
      {/* Header com logo e info do utilizador */}
      <div className="shrink-0 px-4 pt-5 pb-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
            <img
              alt="Logo SNGM"
              className="w-7 h-7 object-contain brightness-0 invert"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAu2m9RRa-LlHbHloUHjrf-2ci5m_soz0PgxCJXueWnjwJowVkMWhBhYwbAU_F39uty279793pFjE5GyXDpUDNPnQWPRnOsIB047pcHf74HSiP79sTrc0yDImFXI8dYHPEtk1w7muIjmQFbNTG1Uw96lSBcjkDKmWN6cQDgUg0LVoVG6--q7ERfdVWP_c8VW1Vc83ZM__uaRCgXsm3LXMWcBZKGNyiO_68v9TgttWFE_Vz4MFKXuMZ3eLELj7Q02MfQ7a9rzmDKXtg"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[17px] font-bold text-white leading-tight">SNGM-AO</h2>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.15em] mt-0.5">Morgues de Angola</p>
          </div>
        </div>

        {/* Perfil do utilizador */}
        {user && (
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/10">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white text-xs font-bold shrink-0">
              {(user.nome || user.email || '?').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold text-white truncate">{user.nome || user.email}</p>
              <p className="text-[10px] text-white/60 truncate">{user.perfil || 'Utilizador'}</p>
            </div>
          </div>
        )}
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 pb-3">
        {/* Dashboard fixo no topo */}
        <button
          type="button"
          onClick={() => handleNavigate('/')}
          className={[
            'flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[13px] transition-all duration-150 mb-3',
            location.pathname === '/'
              ? 'bg-surface-container-lowest text-primary font-semibold shadow-lg shadow-black/20'
              : 'text-white/85 hover:bg-white/10 hover:text-white',
          ].join(' ')}
        >
          <span className={`flex w-8 h-8 shrink-0 items-center justify-center rounded-lg ${
            location.pathname === '/' ? 'bg-primary/10' : 'bg-white/10'
          }`}>
            <Icon name="dashboard" className="text-lg" />
          </span>
          <span className="font-label-md">Painel Geral</span>
        </button>

        {/* Renderizar seções do sidebarConfig — cada secção é um item único */}
        {sidebarConfig.sections.map(renderItem)}
      </nav>

      {/* Footer com logout */}
      <div className="shrink-0 border-t border-white/10 px-3 py-3 space-y-1">
        <button
          type="button"
          onClick={() => handleNavigate('/manual')}
          className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[13px] text-white/85 hover:bg-white/10 hover:text-white transition-all"
        >
          <span className="flex w-8 h-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
            <Icon name="menu_book" className="text-lg" />
          </span>
          <span className="font-label-md">Manual do Sistema</span>
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[13px] text-error hover:bg-error/10 hover:text-error transition-all"
        >
          <span className="flex w-8 h-8 shrink-0 items-center justify-center rounded-lg bg-error/10">
            <Icon name="logout" className="text-lg" />
          </span>
          <span className="font-label-md">Terminar Sessão</span>
        </button>
      </div>
    </aside>
  )

  return (
    <>
      <input className="hidden" id="sidenav-open" type="checkbox" checked={mobileOpen} onChange={(e) => { if (!e.target.checked) onMobileClose() }} />
      {mobileOpen && (
        <label className="sidenav-overlay fixed inset-0 bg-black/40 z-[55] hidden md:block" htmlFor="sidenav-open" onClick={onMobileClose} />
      )}

      <div
        className={[
          'fixed inset-y-0 left-0 z-[60] h-screen',
          SIDEBAR_WIDTH,
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
          'transition-transform duration-300',
        ].join(' ')}
      >
        {drawerContent}
      </div>
    </>
  )
}

export default Sidebar
