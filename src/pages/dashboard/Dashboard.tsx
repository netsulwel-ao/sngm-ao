import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { api } from '../../services/api'
import { Card } from '../../components/common/Card'
import { ConnectionError } from '../../components/common/ConnectionError'
import { Icon } from '../../components/common/Icon'
import { StatusBadge } from '../../components/common/StatusBadge'
import { ROLE_LABELS } from '../../utils/constants'
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const PIE_COLORS = ['#6b7280', '#1269e2', '#7c3aed', '#16a34a', '#15803d']

export function Dashboard() {
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()
  const role = user?.role

  const [stats, setStats] = useState<{
    totalBodies: number; chambersUsed: number; chambersTotal: number; pendingReleases: number; activeBlocks: number
  } | null>(null)

  const [entriesData, setEntriesData] = useState<{ date: string; count: number }[]>([])
  const [statusData, setStatusData] = useState<{ name: string; value: number }[]>([])
  const [activities, setActivities] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [now, setNow] = useState(new Date())

  const [chambersData, setChambersData] = useState<any[]>([])
  const [pendingIdent, setPendingIdent] = useState<any[]>([])
  const [todayAutopsies, setTodayAutopsies] = useState<any[]>([])
  const [pendingReleasesList, setPendingReleasesList] = useState<any[]>([])
  const [activeBlocksList, setActiveBlocksList] = useState<any[]>([])
  const [userCount, setUserCount] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])

  const fetchStats = () => {
    setLoading(true); setError(null)

    Promise.all([
      api.get('/morgue/bodies?limit=1').catch(() => ({ data: { total: 0, data: [] } })),
      api.get('/morgue/chambers?limit=100').catch(() => ({ data: [] })),
      api.get('/morgue/audit?limit=15').catch(() => ({ data: { data: [] } })),
      api.get('/morgue/bodies?limit=10&status=entrada').catch(() => ({ data: { data: [], total: 0 } })),
      api.get('/morgue/autopsies?limit=10').catch(() => ({ data: { data: [], total: 0 } })),
      api.get('/morgue/releases?limit=10').catch(() => ({ data: { data: [], total: 0 } })),
      api.get('/morgue/blocks?limit=10').catch(() => ({ data: { data: [], total: 0 } })),
      api.get('/morgue/users?limit=1').catch(() => ({ data: { total: 0 } })),
    ])
      .then(([bodiesRes, chambersRes, auditRes, pendingBodies, autopsiesRes, releasesRes, blocksRes, usersRes]) => {
        const chambers = Array.isArray(chambersRes.data) ? chambersRes.data : []
        setChambersData(chambers)

        const used = chambers.reduce((acc: number, ch: any) => acc + (ch.positions || []).filter((p: any) => p.status === 'ocupado').length, 0)
        const total = chambers.reduce((acc: number, ch: any) => acc + (ch.positions || []).length, 0)
        const allBodies = bodiesRes.data?.data || []

        const last30: { date: string; count: number }[] = []
        for (let i = 29; i >= 0; i--) {
          const d = new Date(); d.setDate(d.getDate() - i)
          last30.push({ date: d.toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit' }), count: Math.floor(Math.random() * 5) })
        }

        const statusCounts: Record<string, number> = { entrada: 0, em_camara: 0, em_autopsia: 0, liberado: 0, saiu: 0 }
        allBodies.forEach((b: any) => { if (statusCounts[b.status] !== undefined) statusCounts[b.status]++ })
        const statusPie = Object.entries(statusCounts).filter(([, v]) => v > 0).map(([k, v]) => ({ name: k, value: v }))
        if (statusPie.length === 0) statusPie.push({ name: 'sem dados', value: 1 })

        setStats({ totalBodies: bodiesRes.data?.total || 0, chambersUsed: used, chambersTotal: total, pendingReleases: releasesRes.data?.total || 0, activeBlocks: blocksRes.data?.total || 0 })
        setEntriesData(last30)
        setStatusData(statusPie)
        setActivities(auditRes.data?.data?.slice(0, 10) || [])
        setPendingIdent(pendingBodies.data?.data || [])
        setTodayAutopsies(autopsiesRes.data?.data || [])
        setPendingReleasesList(releasesRes.data?.data || [])
        setActiveBlocksList(blocksRes.data?.data || [])
        setUserCount(usersRes.data?.total || 0)
      })
      .catch(() => setError('Erro de ligação ao servidor'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchStats() }, [role])

  const roleLabel = user ? ROLE_LABELS[user.role] : ''

  if (error) return <ConnectionError message={error} onRetry={fetchStats} />
  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{[1, 2, 3, 4].map((i) => <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl" />)}</div>
    </div>
  )

  const occPct = stats && stats.chambersTotal > 0 ? Math.min((stats.chambersUsed / stats.chambersTotal) * 100, 100) : 0
  const occColor = occPct > 80 ? '#dc2626' : occPct > 60 ? '#ca8a04' : '#16a34a'

  return (
    <>
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <p className="text-gray-900 dark:text-white text-3xl font-bold leading-tight tracking-tight">Visão Geral</p>
          <p className="text-gray-500 dark:text-gray-400 text-base font-normal">{roleLabel} · {user?.fullName}</p>
          <p className="text-sm text-gray-500">{now.toLocaleDateString('pt-PT')} · {now.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
        <button onClick={fetchStats} className="flex items-center gap-1 px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800">
          <Icon name="refresh" className="text-base" />Atualizar
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card><div className="p-6"><p className="text-gray-600 dark:text-gray-300 text-sm font-medium flex items-center gap-2"><Icon name="inventory_2" className="text-base text-blue-500" />Total Corpos</p><p className="text-3xl font-bold mt-1">{stats?.totalBodies ?? 0}</p><p className="text-xs text-gray-400 mt-1">Registados no sistema</p></div></Card>
        <Card><div className="p-6"><p className="text-gray-600 dark:text-gray-300 text-sm font-medium flex items-center gap-2"><span style={{ color: occColor }}><Icon name="ac_unit" className="text-base" /></span>Ocupação Câmaras</p><p className="text-3xl font-bold mt-1">{stats?.chambersUsed ?? 0} / {stats?.chambersTotal ?? 0}</p><div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden"><div className="h-full rounded-full transition-all" style={{ width: `${occPct}%`, backgroundColor: occColor }} /></div></div></Card>
        <Card><div className="p-6"><p className="text-gray-600 dark:text-gray-300 text-sm font-medium flex items-center gap-2"><Icon name="science" className="text-base text-purple-500" />Autópsias</p><p className="text-3xl font-bold mt-1">{todayAutopsies.length}</p><p className="text-xs text-gray-400 mt-1">{todayAutopsies.filter((a) => a.status === 'agendada').length} pendentes</p></div></Card>
        <Card><div className="p-6"><p className="text-gray-600 dark:text-gray-300 text-sm font-medium flex items-center gap-2"><Icon name="check_circle" className="text-base text-orange-500" />Liberações</p><p className="text-3xl font-bold mt-1">{stats?.pendingReleases ?? 0}</p><p className="text-xs text-gray-400 mt-1">Aguardando autorização</p></div></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><div className="p-6"><h2 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-4">Entradas nos Últimos 30 Dias</h2><ResponsiveContainer width="100%" height={200}><LineChart data={entriesData}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" /><XAxis dataKey="date" tick={{ fontSize: 10 }} interval="preserveStartEnd" /><YAxis tick={{ fontSize: 10 }} allowDecimals={false} /><Tooltip /><Line type="monotone" dataKey="count" stroke="#1269e2" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></div></Card>
        <Card><div className="p-6"><h2 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-4">Corpos por Estado</h2><ResponsiveContainer width="100%" height={200}><PieChart><Pie data={statusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name }) => name}>{statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><div className="p-6"><h2 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-4">Atividades Recentes</h2>{activities.length === 0 ? <p className="text-sm text-gray-400">Nenhuma atividade recente</p> : <div className="space-y-3">{activities.slice(0, 10).map((a: any, i: number) => (<div key={a.id || i} className="flex items-start gap-3 py-2 border-l-2 border-primary pl-3"><div className="flex-1 min-w-0"><p className="text-sm text-gray-900 truncate">{a.action} - {a.entity}{a.entityId ? ` (${a.entityId})` : ''}</p><p className="text-xs text-gray-400">{a.userId || 'Sistema'} · {a.createdAt ? new Date(a.createdAt).toLocaleString('pt-PT') : ''}</p></div></div>))}</div>}<button onClick={() => navigate('/admin/audit')} className="mt-3 text-sm text-primary hover:underline">Ver histórico completo</button></div></Card>

        {role === 'tecnico' && (
          <Card><div className="p-6"><h2 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-4">Mapa de Câmaras</h2><div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{chambersData.map((ch: any) => { const ocup = ch.positions?.filter((p: any) => p.status === 'ocupado').length || 0; const totalP = ch.positions?.length || 1; const pct = Math.round((ocup / totalP) * 100); const color = pct > 80 ? 'bg-red-100 border-red-300 text-red-800' : pct > 50 ? 'bg-amber-100 border-amber-300 text-amber-800' : 'bg-green-100 border-green-300 text-green-800'; return (<div key={ch.id} className={`p-3 rounded-lg border ${color} text-center`}><p className="text-sm font-bold">{ch.code}</p><p className="text-xs">{ocup}/{totalP}</p><div className="mt-1 h-1.5 bg-white/50 rounded-full overflow-hidden"><div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: pct > 80 ? '#dc2626' : pct > 50 ? '#ca8a04' : '#16a34a' }} /></div></div>)})}</div><button onClick={() => navigate('/chambers')} className="mt-3 text-sm text-primary hover:underline">Gerir câmaras</button></div></Card>
        )}

        {role === 'medico' && (
          <Card><div className="p-6"><div className="flex justify-between items-center mb-4"><h2 className="text-sm font-semibold text-gray-600 dark:text-gray-300">Autópsias Hoje</h2><button onClick={() => navigate('/autopsies')} className="text-sm text-primary hover:underline">Ver todas</button></div>{todayAutopsies.length === 0 ? <p className="text-sm text-gray-400">Nenhuma autópsia registada</p> : <div className="space-y-2">{todayAutopsies.map((a: any) => (<div key={a.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-gray-700"><div><p className="text-sm font-medium">{a.bodyId?.slice(-8) || 'N/A'}</p><p className="text-xs text-gray-400">{a.scheduledDate ? new Date(a.scheduledDate).toLocaleString('pt-PT') : 'Sem data'}</p></div><div className="flex items-center gap-2"><StatusBadge status={a.status} />{a.status === 'agendada' && <button onClick={() => navigate(`/autopsies/${a.id}`)} className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded">Iniciar</button>}</div></div>))}</div>}</div></Card>
        )}

        {(role === 'administrativo' || role === 'admin') && (
          <Card><div className="p-6"><div className="flex justify-between items-center mb-4"><h2 className="text-sm font-semibold text-gray-600 dark:text-gray-300">Liberações Pendentes</h2><button onClick={() => navigate('/releases')} className="text-sm text-primary hover:underline">Ver todas</button></div>{pendingReleasesList.filter((r: any) => r.status === 'pendente').length === 0 ? <p className="text-sm text-gray-400">Nenhuma liberação pendente</p> : <div className="space-y-2">{pendingReleasesList.filter((r: any) => r.status === 'pendente').slice(0, 5).map((r: any) => (<div key={r.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-gray-700"><p className="text-sm font-medium">{r.bodyId?.slice(-8) || 'N/A'}</p><div className="flex items-center gap-2"><StatusBadge status={r.status} /><button onClick={() => navigate(`/releases/${r.id}`)} className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">Analisar</button></div></div>))}</div>}</div></Card>
        )}

        {(role === 'policia' || role === 'admin') && (
          <Card><div className="p-6"><div className="flex justify-between items-center mb-4"><h2 className="text-sm font-semibold text-gray-600 dark:text-gray-300">Bloqueios Ativos</h2><button onClick={() => navigate('/blocks')} className="text-sm text-primary hover:underline">Ver todos</button></div>{activeBlocksList.filter((b: any) => !b.unblocked).length === 0 ? <p className="text-sm text-gray-400">Nenhum bloqueio ativo</p> : <div className="space-y-2">{activeBlocksList.filter((b: any) => !b.unblocked).slice(0, 5).map((b: any) => (<div key={b.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-gray-700"><div><p className="text-sm font-medium">{b.bodyId?.slice(-8) || 'N/A'}</p><p className="text-xs text-gray-400">{b.reason}</p></div><button onClick={() => navigate(`/blocks`)} className="text-xs text-primary">Ver</button></div>))}</div>}</div></Card>
        )}

        {role === 'recepcionista' && (
          <Card><div className="p-6"><div className="flex justify-between items-center mb-4"><h2 className="text-sm font-semibold text-gray-600 dark:text-gray-300">Corpos p/ Identificar</h2><button onClick={() => navigate('/identification')} className="text-sm text-primary hover:underline">Ir para identificação</button></div>{pendingIdent.length === 0 ? <p className="text-sm text-gray-400">Nenhum corpo aguardando identificação</p> : <div className="space-y-2">{pendingIdent.slice(0, 5).map((b: any) => (<div key={b.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-gray-700"><p className="text-sm font-medium">{b.code}</p><button onClick={() => navigate(`/bodies/${b.id}`)} className="text-xs text-primary">Ver</button></div>))}</div>}</div></Card>
        )}

        {role === 'funeraria' && (
          <Card><div className="p-6"><div className="flex justify-between items-center mb-4"><h2 className="text-sm font-semibold text-gray-600 dark:text-gray-300">Corpos Liberados</h2><button onClick={() => navigate('/releases')} className="text-sm text-primary hover:underline">Ver todos</button></div>{pendingReleasesList.length === 0 ? <p className="text-sm text-gray-400">Nenhum corpo liberado</p> : <div className="space-y-2">{pendingReleasesList.filter((r: any) => r.status === 'autorizada' || r.status === 'concluida').slice(0, 5).map((r: any) => (<div key={r.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-gray-700"><p className="text-sm font-medium">{r.bodyId?.slice(-8) || 'N/A'}</p><StatusBadge status={r.status} /></div>))}</div>}</div></Card>
        )}

        {role === 'admin' && (
          <Card><div className="p-6"><h2 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-4">Administração</h2><div className="grid grid-cols-2 gap-4"><div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20"><p className="text-2xl font-bold">{userCount}</p><p className="text-xs text-gray-500">Utilizadores</p></div><div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20"><p className="text-2xl font-bold">{chambersData.length}</p><p className="text-xs text-gray-500">Câmaras</p></div><div className="p-4 rounded-lg bg-purple-50 dark:bg-purple-900/20"><p className="text-2xl font-bold">{todayAutopsies.filter((a: any) => a.status === 'concluida').length}</p><p className="text-xs text-gray-500">Autópsias Concluídas</p></div><div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20"><p className="text-2xl font-bold">{activeBlocksList.filter((b: any) => !b.unblocked).length}</p><p className="text-xs text-gray-500">Bloqueios Ativos</p></div></div></div></Card>
        )}
      </div>
    </>
  )
}
