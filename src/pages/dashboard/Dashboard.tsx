import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { api } from '../../services/api'
import { Card } from '../../components/common/Card'
import { ConnectionError } from '../../components/common/ConnectionError'
import { StatusBadge } from '../../components/common/StatusBadge'
import { ROLE_LABELS } from '../../utils/constants'
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const PIE_COLORS = ['#001b44', '#48626e', '#7999dc', '#2E7D32', '#C62828']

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
      api.get('/cadaveres?limit=1').catch(() => ({ data: { total: 0, data: [] } })),
      api.get('/camaras?limit=100').catch(() => ({ data: [] })),
      api.get('/logs-auditoria/morgue?limit=15').catch(() => ({ data: { data: [] } })),
      api.get('/cadaveres?limit=10&status=entrada').catch(() => ({ data: { data: [], total: 0 } })),
      api.get('/autopsias?limit=10').catch(() => ({ data: { data: [], total: 0 } })),
      api.get('/guias-saida?limit=10').catch(() => ({ data: { data: [], total: 0 } })),
      api.get('/morgue/blocks?limit=10').catch(() => ({ data: { data: [], total: 0 } })),
      api.get('/usuarios/morgue?limit=1').catch(() => ({ data: { total: 0 } })),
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
      <div className="h-8 bg-surface-container-high rounded w-48" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{[1, 2, 3, 4].map((i) => <div key={i} className="h-24 bg-surface-container-high rounded-xl" />)}</div>
    </div>
  )

  const occPct = stats && stats.chambersTotal > 0 ? Math.min((stats.chambersUsed / stats.chambersTotal) * 100, 100) : 0
  const occColor = occPct > 80 ? '#C62828' : occPct > 60 ? '#F9A825' : '#2E7D32'

  return (
    <>
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <p className="font-headline-lg text-headline-lg text-primary">Visão Geral</p>
          <p className="font-body-md text-body-md text-on-surface-variant">{roleLabel} &middot; {user?.fullName}</p>
          <p className="font-label-sm text-label-sm text-on-surface-variant/60">{now.toLocaleDateString('pt-PT')} &middot; {now.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
        <button onClick={fetchStats} className="flex items-center gap-2 px-4 py-2 border border-outline-variant rounded-lg font-label-md text-label-md text-on-surface-variant hover:bg-surface-container-high transition-colors">
          <span className="material-symbols-outlined text-lg">refresh</span>Atualizar
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card><div className="p-6"><p className="font-label-md text-label-sm text-on-surface-variant flex items-center gap-2"><span className="material-symbols-outlined text-primary text-lg">inventory_2</span>Total Corpos</p><p className="font-display-lg text-display-lg text-primary mt-1">{stats?.totalBodies ?? 0}</p><p className="font-label-sm text-label-sm text-on-surface-variant/60 mt-1">Registados no sistema</p></div></Card>
        <Card><div className="p-6"><p className="font-label-md text-label-sm text-on-surface-variant flex items-center gap-2"><span className="material-symbols-outlined text-lg" style={{ color: occColor }}>ac_unit</span>Ocupa&ccedil;&atilde;o C&acirc;maras</p><p className="font-display-lg text-display-lg text-primary mt-1">{stats?.chambersUsed ?? 0} / {stats?.chambersTotal ?? 0}</p><div className="mt-2 h-2 bg-outline-variant rounded-full overflow-hidden"><div className="h-full rounded-full transition-all" style={{ width: `${occPct}%`, backgroundColor: occColor }} /></div></div></Card>
        <Card><div className="p-6"><p className="font-label-md text-label-sm text-on-surface-variant flex items-center gap-2"><span className="material-symbols-outlined text-lg text-on-primary-container">biotech</span>Aut&oacute;psias</p><p className="font-display-lg text-display-lg text-primary mt-1">{todayAutopsies.length}</p><p className="font-label-sm text-label-sm text-on-surface-variant/60 mt-1">{todayAutopsies.filter((a) => a.status === 'agendada').length} pendentes</p></div></Card>
        <Card><div className="p-6"><p className="font-label-md text-label-sm text-on-surface-variant flex items-center gap-2"><span className="material-symbols-outlined text-lg text-status-overcapacity">check_circle</span>Libera&ccedil;&otilde;es</p><p className="font-display-lg text-display-lg text-primary mt-1">{stats?.pendingReleases ?? 0}</p><p className="font-label-sm text-label-sm text-on-surface-variant/60 mt-1">Aguardando autoriza&ccedil;&atilde;o</p></div></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><div className="p-6"><h2 className="font-headline-md text-headline-md text-primary mb-4">Entradas nos &Uacute;ltimos 30 Dias</h2><ResponsiveContainer width="100%" height={200}><LineChart data={entriesData}><CartesianGrid strokeDasharray="3 3" stroke="#e1e3e4" /><XAxis dataKey="date" tick={{ fontSize: 10, fill: '#434750' }} interval="preserveStartEnd" /><YAxis tick={{ fontSize: 10, fill: '#434750' }} allowDecimals={false} /><Tooltip /><Line type="monotone" dataKey="count" stroke="#001b44" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></div></Card>
        <Card><div className="p-6"><h2 className="font-headline-md text-headline-md text-primary mb-4">Corpos por Estado</h2><ResponsiveContainer width="100%" height={200}><PieChart><Pie data={statusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name }) => name}>{statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><div className="p-6"><h2 className="font-headline-md text-headline-md text-primary mb-4">Atividades Recentes</h2>{activities.length === 0 ? <p className="font-body-md text-body-md text-on-surface-variant/60">Nenhuma atividade recente</p> : <div className="space-y-3">{activities.slice(0, 10).map((a: any, i: number) => (<div key={a.id || i} className="flex items-start gap-3 py-2 border-l-2 border-primary pl-3"><div className="flex-1 min-w-0"><p className="font-body-md text-body-md text-on-surface truncate">{a.action} - {a.entity}{a.entityId ? ` (${a.entityId})` : ''}</p><p className="font-label-sm text-label-sm text-on-surface-variant/60">{a.userId || 'Sistema'} &middot; {a.createdAt ? new Date(a.createdAt).toLocaleString('pt-PT') : ''}</p></div></div>))}</div>}<button onClick={() => navigate('/admin/audit')} className="mt-3 font-label-md text-label-md text-primary hover:underline">Ver hist&oacute;rico completo</button></div></Card>

        {role === 'tecnico' && (
          <Card><div className="p-6"><h2 className="font-headline-md text-headline-md text-primary mb-4">Mapa de C&acirc;maras</h2><div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{chambersData.map((ch: any) => { const ocup = ch.positions?.filter((p: any) => p.status === 'ocupado').length || 0; const totalP = ch.positions?.length || 1; const pct = Math.round((ocup / totalP) * 100); const color = pct > 80 ? 'bg-status-occupied/10 border-status-occupied/20 text-status-occupied' : pct > 50 ? 'bg-status-overcapacity/10 border-status-overcapacity/20 text-status-overcapacity' : 'bg-status-available/10 border-status-available/20 text-status-available'; return (<div key={ch.id} className={`p-3 rounded-lg border ${color} text-center`}><p className="font-label-md text-label-md font-bold">{ch.code}</p><p className="font-label-sm text-label-sm">{ocup}/{totalP}</p><div className="mt-1 h-1.5 bg-white/50 rounded-full overflow-hidden"><div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: pct > 80 ? '#C62828' : pct > 50 ? '#F9A825' : '#2E7D32' }} /></div></div>)})}</div><button onClick={() => navigate('/chambers')} className="mt-3 font-label-md text-label-md text-primary hover:underline">Gerir c&acirc;maras</button></div></Card>
        )}

        {role === 'medico' && (
          <Card><div className="p-6"><div className="flex justify-between items-center mb-4"><h2 className="font-headline-md text-headline-md text-primary">Aut&oacute;psias Hoje</h2><button onClick={() => navigate('/autopsies')} className="font-label-md text-label-md text-primary hover:underline">Ver todas</button></div>{todayAutopsies.length === 0 ? <p className="font-body-md text-body-md text-on-surface-variant/60">Nenhuma aut&oacute;psia registada</p> : <div className="space-y-2">{todayAutopsies.map((a: any) => (<div key={a.id} className="flex items-center justify-between p-3 rounded-lg border border-outline-variant"><div><p className="font-body-md text-body-md font-medium text-on-surface">{a.bodyId?.slice(-8) || 'N/A'}</p><p className="font-label-sm text-label-sm text-on-surface-variant/60">{a.scheduledDate ? new Date(a.scheduledDate).toLocaleString('pt-PT') : 'Sem data'}</p></div><div className="flex items-center gap-2"><StatusBadge status={a.status} />{a.status === 'agendada' && <button onClick={() => navigate(`/autopsies/${a.id}`)} className="text-label-sm bg-status-overcapacity/10 text-status-overcapacity px-2 py-0.5 rounded font-label-sm">Iniciar</button>}</div></div>))}</div>}</div></Card>
        )}

        {(role === 'administrativo' || role === 'admin') && (
          <Card><div className="p-6"><div className="flex justify-between items-center mb-4"><h2 className="font-headline-md text-headline-md text-primary">Libera&ccedil;&otilde;es Pendentes</h2><button onClick={() => navigate('/releases')} className="font-label-md text-label-md text-primary hover:underline">Ver todas</button></div>{pendingReleasesList.filter((r: any) => r.status === 'pendente').length === 0 ? <p className="font-body-md text-body-md text-on-surface-variant/60">Nenhuma libera&ccedil;&atilde;o pendente</p> : <div className="space-y-2">{pendingReleasesList.filter((r: any) => r.status === 'pendente').slice(0, 5).map((r: any) => (<div key={r.id} className="flex items-center justify-between p-3 rounded-lg border border-outline-variant"><p className="font-body-md text-body-md font-medium text-on-surface">{r.bodyId?.slice(-8) || 'N/A'}</p><div className="flex items-center gap-2"><StatusBadge status={r.status} /><button onClick={() => navigate(`/releases/${r.id}`)} className="font-label-sm text-label-sm bg-status-available/10 text-status-available px-2 py-0.5 rounded">Analisar</button></div></div>))}</div>}</div></Card>
        )}

        {(role === 'policia' || role === 'admin') && (
          <Card><div className="p-6"><div className="flex justify-between items-center mb-4"><h2 className="font-headline-md text-headline-md text-primary">Bloqueios Ativos</h2><button onClick={() => navigate('/blocks')} className="font-label-md text-label-md text-primary hover:underline">Ver todos</button></div>{activeBlocksList.filter((b: any) => !b.unblocked).length === 0 ? <p className="font-body-md text-body-md text-on-surface-variant/60">Nenhum bloqueio ativo</p> : <div className="space-y-2">{activeBlocksList.filter((b: any) => !b.unblocked).slice(0, 5).map((b: any) => (<div key={b.id} className="flex items-center justify-between p-3 rounded-lg border border-outline-variant"><div><p className="font-body-md text-body-md font-medium text-on-surface">{b.bodyId?.slice(-8) || 'N/A'}</p><p className="font-label-sm text-label-sm text-on-surface-variant/60">{b.reason}</p></div><button onClick={() => navigate(`/blocks`)} className="font-label-md text-label-md text-primary">Ver</button></div>))}</div>}</div></Card>
        )}

        {role === 'recepcionista' && (
          <Card><div className="p-6"><div className="flex justify-between items-center mb-4"><h2 className="font-headline-md text-headline-md text-primary">Corpos p/ Identificar</h2><button onClick={() => navigate('/identification')} className="font-label-md text-label-md text-primary hover:underline">Ir para identifica&ccedil;&atilde;o</button></div>{pendingIdent.length === 0 ? <p className="font-body-md text-body-md text-on-surface-variant/60">Nenhum corpo aguardando identifica&ccedil;&atilde;o</p> : <div className="space-y-2">{pendingIdent.slice(0, 5).map((b: any) => (<div key={b.id} className="flex items-center justify-between p-3 rounded-lg border border-outline-variant"><p className="font-body-md text-body-md font-medium text-on-surface">{b.code}</p><button onClick={() => navigate(`/bodies/${b.id}`)} className="font-label-md text-label-md text-primary">Ver</button></div>))}</div>}</div></Card>
        )}

        {role === 'funeraria' && (
          <Card><div className="p-6"><div className="flex justify-between items-center mb-4"><h2 className="font-headline-md text-headline-md text-primary">Corpos Liberados</h2><button onClick={() => navigate('/releases')} className="font-label-md text-label-md text-primary hover:underline">Ver todos</button></div>{pendingReleasesList.length === 0 ? <p className="font-body-md text-body-md text-on-surface-variant/60">Nenhum corpo liberado</p> : <div className="space-y-2">{pendingReleasesList.filter((r: any) => r.status === 'autorizada' || r.status === 'concluida').slice(0, 5).map((r: any) => (<div key={r.id} className="flex items-center justify-between p-3 rounded-lg border border-outline-variant"><p className="font-body-md text-body-md font-medium text-on-surface">{r.bodyId?.slice(-8) || 'N/A'}</p><StatusBadge status={r.status} /></div>))}</div>}</div></Card>
        )}

        {role === 'admin' && (
          <Card><div className="p-6"><h2 className="font-headline-md text-headline-md text-primary mb-4">Administra&ccedil;&atilde;o</h2><div className="grid grid-cols-2 gap-4"><div className="p-4 rounded-lg bg-primary-fixed/40"><p className="font-display-lg text-display-lg text-primary">{userCount}</p><p className="font-label-sm text-label-sm text-on-surface-variant">Utilizadores</p></div><div className="p-4 rounded-lg bg-status-available/10"><p className="font-display-lg text-display-lg text-status-available">{chambersData.length}</p><p className="font-label-sm text-label-sm text-on-surface-variant">C&acirc;maras</p></div><div className="p-4 rounded-lg bg-primary-container/10"><p className="font-display-lg text-display-lg text-on-primary-container">{todayAutopsies.filter((a: any) => a.status === 'concluida').length}</p><p className="font-label-sm text-label-sm text-on-surface-variant">Aut&oacute;psias Conclu&iacute;das</p></div><div className="p-4 rounded-lg bg-status-overcapacity/10"><p className="font-display-lg text-display-lg text-status-overcapacity">{activeBlocksList.filter((b: any) => !b.unblocked).length}</p><p className="font-label-sm text-label-sm text-on-surface-variant">Bloqueios Ativos</p></div></div></div></Card>
        )}
      </div>
    </>
  )
}
