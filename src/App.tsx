import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import { ProtectedRoute } from './components/common/ProtectedRoute'
import { MainLayout } from './components/layout/MainLayout'
import { Login } from './pages/auth/Login'
import { Dashboard } from './pages/dashboard/Dashboard'
import { BodiesList } from './pages/bodies/BodiesList'
import { BodyEntry } from './pages/bodies/BodyEntry'
import { BodyDetails } from './pages/bodies/BodyDetails'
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

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <MainLayout>{children}</MainLayout>
    </ProtectedRoute>
  )
}

export default function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/" element={<AppLayout><Dashboard /></AppLayout>} />
      <Route path="/bodies" element={<AppLayout><BodiesList /></AppLayout>} />
      <Route path="/bodies/entry" element={<AppLayout><BodyEntry /></AppLayout>} />
      <Route path="/bodies/busca" element={<Navigate to="/bodies?busca=1" replace />} />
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
      <Route path="/admin/audit" element={<AppLayout><Audit /></AppLayout>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
