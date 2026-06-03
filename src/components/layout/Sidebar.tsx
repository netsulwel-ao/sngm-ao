import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getSidebarConfig, type SidebarSection } from '../../config/sidebarConfig'
import { useAuthStore } from '../../store/authStore'
import { normalizeAppPath } from '../../utils/routePaths'
import { Icon } from '../common/Icon'

const SIDEBAR_WIDTH = 'w-64'

interface SidebarProps {
  mobileOpen: boolean
  onMobileClose: () => void
}

function profileToSidebarPerfil(role?: string) {
  switch (role) {
    case 'tecnico':
      return 'Técnico de Morgue'
    case 'medico':
      return 'Médico Legista'
    case 'admin':
      return 'Administrador Local'
    case 'auditor':
      return 'Auditor Nacional'
    default:
      return 'Recepcionista'
  }
}

export function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const sidebarConfig = getSidebarConfig(profileToSidebarPerfil(user?.role))
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({})

  useEffect(() => {
    const saved = localStorage.getItem('@SNGM:sidebar')
    if (saved) {
      try {
        setExpandedSections(JSON.parse(saved).expandedSections || {})
        return
      } catch {
        localStorage.removeItem('@SNGM:sidebar')
      }
    }

    setExpandedSections(
      sidebarConfig.sections.reduce<Record<string, boolean>>((acc, section) => {
        acc[section.id] = true
        return acc
      }, {}),
    )
  }, [user?.role])

  useEffect(() => {
    localStorage.setItem('@SNGM:sidebar', JSON.stringify({ expandedSections }))
  }, [expandedSections])

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }))
  }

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
    if (targetQuery) {
      return location.pathname === targetPath && location.search.includes(targetQuery.split('=')[0])
    }
    return location.pathname === targetPath
  }

  const renderSection = (section: SidebarSection) => {
    const isExpanded = expandedSections[section.id]

    return (
      <div key={section.id} className="mb-1">
        <button
          type="button"
          onClick={() => toggleSection(section.id)}
          className="flex h-10 w-full items-center gap-3 rounded-lg px-4 text-left text-xs font-semibold uppercase text-on-primary-container hover:bg-primary/10"
        >
          <span className="flex w-5 shrink-0 items-center justify-center">
            <Icon name={section.icon} className="text-base" />
          </span>
          <span className="min-w-0 flex-1 truncate">{section.label}</span>
          <Icon name={isExpanded ? 'expand_more' : 'chevron_right'} className="text-sm shrink-0" />
        </button>

        {isExpanded && (
          <div className="mt-1 space-y-1">
            {section.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => item.to && handleNavigate(item.to)}
                className={[
                  'flex h-10 w-full items-center gap-3 rounded-xl px-4 text-left text-sm transition-colors',
                  isActive(item.to || '')
                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                    : 'text-on-primary-container hover:bg-primary/10',
                ].join(' ')}
              >
                <Icon name={item.icon} className="w-5 shrink-0 text-center text-base" />
                <span className="min-w-0 flex-1 truncate font-label-md">{item.label}</span>
                {!!item.badge && (
                  <span className="rounded-full bg-error px-1.5 text-xs font-bold text-on-error">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  const drawerContent = (
    <aside className="flex h-full min-h-0 flex-col overflow-hidden bg-primary-container">
      <div className="shrink-0 px-6 py-5">
        <div className="flex flex-col gap-2">
          <img alt="Logo SNGM" className="w-12 h-12 object-contain brightness-0 invert opacity-90" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAu2m9RRa-LlHbHloUHjrf-2ci5m_soz0PgxCJXueWnjwJowVkMWhBhYwbAU_F39uty279793pFjE5GyXDpUDRPnQWPRnOsIB047pcHf74HSiP79sTrc0yDImFXI8dYHPEtk1w7muIjmQFbNTG1Uw96lSBcjkDKmWN6cQDgUg0LVoVG6--q7ERfdVWP_c8VW1Vc83ZM__uaRCgXsm3LXMWcBZKGNyiO_68v9TgttWFE_Vz4MFKXuMZ3eLELj7Q02MfQ7a9rzmDKXtg" />
          <div>
            <h2 className="font-headline-md text-headline-md font-bold text-on-primary-fixed leading-tight text-[18px]">SNGM-AO</h2>
            <p className="font-label-sm text-label-sm text-on-primary-container/80 uppercase tracking-widest mt-1">{sidebarConfig.subtitle || 'Versão 2.4'}</p>
          </div>
        </div>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 pb-3 space-y-1">
        {/* Dashboard sempre no topo */}
        <button
          type="button"
          onClick={() => handleNavigate('/')}
          className={[
            'flex h-10 w-full items-center gap-3 rounded-xl px-4 text-left transition-colors',
            location.pathname === '/'
              ? 'bg-primary text-white shadow-md shadow-primary/20'
              : 'text-on-primary-container hover:bg-primary/10',
          ].join(' ')}
        >
          <Icon name="dashboard" className="w-5 shrink-0" />
          <span className="font-label-md">Painel Geral</span>
        </button>

        {/* Renderizar seções do sidebarConfig */}
        {sidebarConfig.sections.map(renderSection)}
      </nav>

      <div className="shrink-0 border-t border-primary/20 bg-primary-container px-3 py-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex h-10 w-full items-center gap-3 rounded-xl px-4 text-left text-error hover:bg-error/10 transition-colors"
        >
          <Icon name="logout" className="w-5 shrink-0" />
          <span className="font-label-md">Sair</span>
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
