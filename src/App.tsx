import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import { ProtectedRoute } from './components/common/ProtectedRoute'
import { MainLayout } from './components/layout/MainLayout'
import { Login } from './pages/auth/Login'
import { Dashboard } from './pages/dashboard/Dashboard'
import { BodiesList } from './pages/bodies/BodiesList'
import { BodyEntry } from './pages/bodies/BodyEntry'
import { BodyDetails } from './pages/bodies/BodyDetails'
import { BodyEdit } from './pages/bodies/BodyEdit'
import { ChambersList } from './pages/chambers/ChambersList'
import { ChamberDetails } from './pages/chambers/ChamberDetails'
import { AutopsiesList } from './pages/autopsies/AutopsiesList'
import { AutopsyDetails } from './pages/autopsies/AutopsyDetails'
import { BlocksList } from './pages/blocks/BlocksList'
import { BlockCreate } from './pages/blocks/BlockCreate'
import { ReleasesList } from './pages/releases/ReleasesList'
import { ReleaseDetails } from './pages/releases/ReleaseDetails'
import { ReportsList } from './pages/reports/ReportsList'
import { Users } from './pages/admin/Users'
import { Settings } from './pages/admin/Settings'
import { Audit } from './pages/admin/Audit'
import { Identification } from './pages/identification/Identification'
import { ManualPage } from './pages/manual/ManualPage'
import { Profile } from './pages/profile/Profile'
import { MorguesList } from './pages/morgues/MorguesList'

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <MainLayout>{children}</MainLayout>
    </ProtectedRoute>
  )
}

const APP_NAME = 'SNGM-AO'

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/login': 'Iniciar Sessão',
  '/bodies': 'Cadáveres',
  '/bodies/entry': 'Nova Entrada',
  '/chambers': 'Câmaras Frigoríficas',
  '/autopsies': 'Autópsias',
  '/blocks': 'Blocos de Processos',
  '/blocks/create': 'Novo Bloco',
  '/releases': 'Levantamentos',
  '/identification': 'Identificação',
  '/reports': 'Relatórios',
  '/morgues': 'Morgues',
  '/admin': 'Utilizadores',
  '/admin/settings': 'Definições',
  '/admin/audit': 'Auditoria',
  '/manual': 'Manual do Sistema',
}

function useDocumentTitle() {
  const { pathname } = useLocation()

  useEffect(() => {
    // Procura título exacto primeiro
    let title = ROUTE_TITLES[pathname]

    if (!title) {
      // Tenta matching por prefixo para rotas com parâmetros
      if (pathname.startsWith('/bodies/') && pathname.endsWith('/edit')) title = 'Editar Cadáver'
      else if (pathname.startsWith('/bodies/')) title = 'Detalhes do Cadáver'
      else if (pathname.startsWith('/chambers/')) title = 'Detalhes da Câmara'
      else if (pathname.startsWith('/autopsies/')) title = 'Detalhes da Autópsia'
      else if (pathname.startsWith('/releases/')) title = 'Detalhes do Levantamento'
    }

    document.title = title ? `${title} | ${APP_NAME}` : APP_NAME
  }, [pathname])
}

export default function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  useDocumentTitle()

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/" element={<AppLayout><Dashboard /></AppLayout>} />
      <Route path="/bodies" element={<AppLayout><BodiesList /></AppLayout>} />
      <Route path="/bodies/entry" element={<AppLayout><BodyEntry /></AppLayout>} />
      <Route path="/bodies/busca" element={<Navigate to="/bodies?busca=1" replace />} />
      <Route path="/bodies/:id/edit" element={<AppLayout><BodyEdit /></AppLayout>} />
      <Route path="/bodies/:id" element={<AppLayout><BodyDetails /></AppLayout>} />
      <Route path="/chambers" element={<AppLayout><ChambersList /></AppLayout>} />
      <Route path="/chambers/:id" element={<AppLayout><ChamberDetails /></AppLayout>} />
      <Route path="/autopsies" element={<AppLayout><AutopsiesList /></AppLayout>} />
      <Route path="/autopsies/agenda" element={<Navigate to="/autopsies?view=agenda" replace />} />
      <Route path="/autopsies/agendar" element={<Navigate to="/autopsies?acao=agendar" replace />} />
      <Route path="/autopsies/:id" element={<AppLayout><AutopsyDetails /></AppLayout>} />
      <Route path="/blocks" element={<AppLayout><BlocksList /></AppLayout>} />
      <Route path="/blocks/create" element={<AppLayout><BlockCreate /></AppLayout>} />
      <Route path="/releases" element={<AppLayout><ReleasesList /></AppLayout>} />
      <Route path="/releases/verificar" element={<Navigate to="/releases?acao=verificar" replace />} />
      <Route path="/releases/emitir" element={<Navigate to="/releases?acao=emitir" replace />} />
      <Route path="/releases/:id" element={<AppLayout><ReleaseDetails /></AppLayout>} />
      <Route path="/identification" element={<AppLayout><Identification /></AppLayout>} />
      <Route path="/reports" element={<AppLayout><ReportsList /></AppLayout>} />
      <Route path="/admin" element={<AppLayout><Users /></AppLayout>} />
      <Route path="/admin/settings" element={<AppLayout><Settings /></AppLayout>} />
      <Route path="/morgues" element={<AppLayout><MorguesList /></AppLayout>} />
      <Route path="/manual" element={<AppLayout><ManualPage /></AppLayout>} />
          <Route path="/admin/audit" element={<AppLayout><Audit /></AppLayout>} />
          <Route path="/profile" element={<AppLayout><Profile /></AppLayout>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
