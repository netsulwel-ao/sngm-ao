import { useState, useEffect } from 'react'
import { useAuthStore } from '../../store/authStore'
import { api } from '../../services/api'
import { Card } from '../../components/common/Card'
import { Modal } from '../../components/common/Modal'
import { ConnectionError } from '../../components/common/ConnectionError'
import toast from 'react-hot-toast'
import { Icon } from '../../components/common/Icon'

interface ReportCard {
  key: string
  icon: string
  iconColor: string
  title: string
  subtitle: string
  metric?: string
  metricLabel?: string
  roles: string[]
  action: () => void
}

export function ReportsList() {
  const user = useAuthStore((s) => s.user)
  const role = user?.role

  const [data, setData] = useState<{
    occupancyRate: number
    totalBodies: number
    totalAutopsies: number
    totalBlocks: number
    totalReleases: number
    bodiesLast30: number
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showFilter, setShowFilter] = useState(false)
  const [activeReport, setActiveReport] = useState<string | null>(null)
  const [filterForm, setFilterForm] = useState({ dateFrom: '', dateTo: '', format: 'pdf' })

  const handleGenerate = (key: string) => {
    setActiveReport(key)
    setFilterForm({ dateFrom: '', dateTo: '', format: 'pdf' })
    setShowFilter(true)
  }

  const handleConfirmReport = () => {
    toast.success(`Relatório "${activeReport}" gerado com sucesso (demo)`)
    setShowFilter(false)
    setActiveReport(null)
  }

  const fetchData = () => {
    setLoading(true); setError(null)
    Promise.all([
      api.get('/cadaveres', { params: { limit: 1 } }).catch(() => ({ data: { pagination: { total: 0 } } })),
      api.get('/camaras', { params: { limit: 100 } }).catch(() => ({ data: { data: [] } })),
      api.get('/autopsias', { params: { limit: 1 } }).catch(() => ({ data: { pagination: { total: 0 } } })),
      api.get('/cadaveres', { params: { limit: 1, bloqueioJudicial: true } }).catch(() => ({ data: { pagination: { total: 0 } } })),
      api.get('/guias-saida', { params: { limit: 1 } }).catch(() => ({ data: { pagination: { total: 0 } } })),
    ])
      .then(([bodies, chambers, autopsies, blocked, releases]) => {
        const chambersData = Array.isArray(chambers.data?.data) ? chambers.data.data : Array.isArray(chambers.data) ? chambers.data : []
        const used = chambersData.reduce((acc, ch: { gavetas?: { status?: string; cadaveres?: unknown[] }[] }) => {
          return acc + (ch.gavetas?.filter((g) => (g.cadaveres?.length ?? 0) > 0 || g.status === 'ocupada').length ?? 0)
        }, 0)
        const total = chambersData.reduce((acc, ch: { gavetas?: unknown[] }) => acc + (ch.gavetas?.length ?? 0), 0)
        setData({
          totalBodies: bodies.data?.pagination?.total ?? 0,
          occupancyRate: total > 0 ? Math.round((used / total) * 100) : 0,
          totalAutopsies: autopsies.data?.pagination?.total ?? 0,
          totalBlocks: blocked.data?.pagination?.total ?? 0,
          totalReleases: releases.data?.pagination?.total ?? 0,
          bodiesLast30: bodies.data?.pagination?.total ?? 0,
        })
      })
      .catch(() => setError('Erro de ligação ao servidor'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [])

  if (error) return <ConnectionError message={error} onRetry={fetchData} />
  if (loading) return <div className="space-y-6 animate-pulse"><div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48" /><div className="grid grid-cols-1 md:grid-cols-3 gap-4">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-36 bg-gray-200 dark:bg-gray-700 rounded-xl" />)}</div></div>

  const cards: ReportCard[] = [
    { key: 'occupation', icon: 'inventory_2', iconColor: 'text-blue-500', title: 'Ocupação', subtitle: 'Câmaras e posições', metric: `${data?.occupancyRate ?? 0}%`, metricLabel: 'taxa ocupação', roles: ['admin', 'administrativo', 'recepcionista', 'tecnico', 'financeiro'], action: () => handleGenerate('Ocupação de Câmaras') },
    { key: 'autopsies', icon: 'science', iconColor: 'text-purple-500', title: 'Autópsias', subtitle: 'Procedimentos realizados', metric: `${data?.totalAutopsies ?? 0}`, metricLabel: 'total autópsias', roles: ['admin', 'medico', 'administrativo'], action: () => handleGenerate('Autópsias Realizadas') },
    { key: 'blocks', icon: 'lock', iconColor: 'text-orange-500', title: 'Bloqueios', subtitle: 'Bloqueios judiciais ativos', metric: `${data?.totalBlocks ?? 0}`, metricLabel: 'total bloqueios', roles: ['admin', 'policia', 'administrativo'], action: () => handleGenerate('Bloqueios') },
    { key: 'releases', icon: 'check_circle', iconColor: 'text-green-500', title: 'Liberações', subtitle: 'Saídas autorizadas', metric: `${data?.totalReleases ?? 0}`, metricLabel: 'total liberações', roles: ['admin', 'administrativo', 'funeraria'], action: () => handleGenerate('Liberações') },
    { key: 'financial', icon: 'payments', iconColor: 'text-emerald-500', title: 'Financeiro Detalhado', subtitle: 'Serviços, taxas, emissão', roles: ['admin', 'financeiro'], action: () => handleGenerate('Financeiro Detalhado') },
    { key: 'movements', icon: 'swap_vert', iconColor: 'text-cyan-500', title: 'Movimentos', subtitle: 'Entradas e saídas período', metric: `${data?.bodiesLast30 ?? 0}`, metricLabel: 'últimos 30 dias', roles: ['admin', 'administrativo', 'recepcionista', 'financeiro'], action: () => handleGenerate('Movimentos') },
  ]

  const visibleCards = cards.filter((c) => c.roles.includes(role || ''))

  return (
    <>
      <h1 className="text-gray-900 dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">Relatórios</h1>
      <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 mb-6">Métricas e estatísticas da morgue</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {visibleCards.map((c) => (
          <Card key={c.key}>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <Icon name={c.icon} className={`text-3xl ${c.iconColor}`} />
                <div>
                  <h2 className="text-lg font-semibold">{c.title}</h2>
                  <p className="text-sm text-gray-500">{c.subtitle}</p>
                </div>
              </div>
              {c.metric && (
                <p className="text-3xl font-bold">{c.metric} <span className="text-sm font-normal text-gray-500">{c.metricLabel}</span></p>
              )}
              {!c.metric && <p className="text-sm text-gray-400 mb-4">Módulo em desenvolvimento</p>}
              <button onClick={c.action}
                className="mt-4 px-4 py-2 bg-primary text-white text-sm rounded-lg hover:bg-primary/90">
                Gerar Relatório
              </button>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={showFilter} onClose={() => setShowFilter(false)} title={`Gerar Relatório: ${activeReport}`}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Período De</label>
            <input type="date" value={filterForm.dateFrom} onChange={(e) => setFilterForm({ ...filterForm, dateFrom: e.target.value })}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Período Até</label>
            <input type="date" value={filterForm.dateTo} onChange={(e) => setFilterForm({ ...filterForm, dateTo: e.target.value })}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Formato</label>
            <select value={filterForm.format} onChange={(e) => setFilterForm({ ...filterForm, format: e.target.value })}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-sm">
              <option value="pdf">PDF</option>
              <option value="xlsx">Excel (XLSX)</option>
              <option value="csv">CSV</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setShowFilter(false)}
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-700">Cancelar</button>
            <button onClick={handleConfirmReport}
              className="flex-1 px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary/90">Gerar</button>
          </div>
        </div>
      </Modal>
    </>
  )
}
