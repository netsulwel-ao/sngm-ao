import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { Footer } from '../common/Footer'
import { useAuthStore } from '../../store/authStore'

const SIDEBAR_WIDTH_CLASS = 'md:ml-72'

const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/bodies': 'Cadáveres',
  '/bodies/entry': 'Novo Registo',
  '/chambers': 'Câmaras & Gavetas',
  '/autopsies': 'Autópsias',
  '/releases': 'Liberação',
  '/blocks': 'Bloqueios',
  '/reports': 'Relatórios',
  '/admin': 'Utilizadores',
  '/admin/settings': 'Configurações',
  '/admin/audit': 'Auditoria',
  '/identification': 'Identificação',
  '/manual': 'Manual do Sistema',
}

interface MainLayoutProps {
  children: React.ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const title = PAGE_TITLES[location.pathname] || 'SNGM-AO'

  return (
    <div className="flex min-h-screen overflow-hidden flex-col">
      <div className="flex flex-1 overflow-hidden">
        <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />

        <main className={`flex-1 flex flex-col min-w-0 overflow-y-auto ${SIDEBAR_WIDTH_CLASS}`}>
          <Topbar title={title} />
          <div className="flex-1 p-4 md:p-6 lg:p-container-padding-desktop">
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </div>
        </main>
      </div>
      <Footer minimal />
    </div>
  )
}

export default MainLayout

