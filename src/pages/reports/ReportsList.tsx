import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useQuery } from '@tanstack/react-query'
import { getDashboardStats, getCausasObito, getOcupacaoProvincial } from '../../services/dashboard.service'
import { getGuiasSaida } from '../../services/release.service'
import { getCadaveres } from '../../services/body.service'
import { getAutopsies } from '../../services/autopsy.service'
import { getBlocks } from '../../services/block.service'
import { getCamaras } from '../../services/chamber.service'
import { Card } from '../../components/common/Card'
import { Modal } from '../../components/common/Modal'
import toast from 'react-hot-toast'
import { Icon } from '../../components/common/Icon'

const TABS = [
  { id: 'visao-geral', label: 'Visão Geral', icon: 'dashboard' },
  { id: 'ocupacao', label: 'Ocupação', icon: 'inventory_2' },
  { id: 'causas-obito', label: 'Causas de Óbito', icon: 'biotech' },
  { id: 'exportar', label: 'Exportar Relatórios', icon: 'file_download' },
] as const

function downloadBlob(data: unknown, filename: string, format: 'csv' | 'json') {
  let content: string
  let mime: string

  if (format === 'csv') {
    const items = Array.isArray(data) ? data : [data]
    if (items.length === 0) { content = 'Sem dados'; mime = 'text/csv' }
    else {
      const headers = Object.keys(items[0] as Record<string, unknown>)
      const rows = items.map((item) =>
        headers.map((h) => {
          const val = (item as Record<string, unknown>)[h]
          const str = val == null ? '' : String(val)
          return str.includes(',') || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str
        }).join(','),
      )
      content = [headers.join(','), ...rows].join('\n')
      mime = 'text/csv'
    }
  } else {
    content = JSON.stringify(data, null, 2)
    mime = 'application/json'
  }

  const blob = new Blob(['\uFEFF' + content], { type: `${mime};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

async function fetchAndDownload(
  label: string,
  fetcher: () => Promise<unknown>,
  format: 'csv' | 'json',
) {
  const toastId = toast.loading(`A gerar ${label}...`)
  try {
    const res = await fetcher()
    const data = Array.isArray(res)
      ? res
      : (res as { data?: unknown[] }).data
      ?? (res as { records?: unknown[] }).records
      ?? []
    const timestamp = new Date().toISOString().slice(0, 10)
    downloadBlob(data, `${label.toLowerCase().replace(/\s+/g, '_')}_${timestamp}.${format}`, format)
    toast.success(`${label} exportado com sucesso`, { id: toastId })
  } catch {
    toast.error(`Erro ao gerar ${label}`, { id: toastId })
  }
}

const REPORT_FETCHERS: Record<string, (format: 'csv' | 'json') => Promise<void>> = {
  'Ocupação de Câmaras': (fmt) => fetchAndDownload('Ocupação de Câmaras', () => getCamaras({ limit: 1000 }), fmt),
  'Autópsias Realizadas': (fmt) => fetchAndDownload('Autópsias Realizadas', () => getAutopsies({ limit: 1000 }), fmt),
  'Bloqueios': (fmt) => fetchAndDownload('Bloqueios', () => getBlocks({ limit: 1000 }), fmt),
  'Liberações': (fmt) => fetchAndDownload('Liberações', () => getGuiasSaida({ limit: 1000 }), fmt),
  'Financeiro Detalhado': (fmt) => fetchAndDownload('Financeiro Detalhado', () => getCadaveres({ limit: 1000 }), fmt),
  'Movimentos': (fmt) => fetchAndDownload('Movimentos', () => getCadaveres({ limit: 1000 }), fmt),
}

interface ReportCard {
  key: string
  reportKey: string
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
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const user = useAuthStore((s) => s.user)
  const role = user?.role

  const VIEW_PARAM = searchParams.get('view')
  const activeTab = !VIEW_PARAM || ['visao-geral', 'ocupacao', 'causas-obito', 'exportar'].includes(VIEW_PARAM)
    ? (VIEW_PARAM || 'visao-geral')
    : 'visao-geral'

  const [showFilter, setShowFilter] = useState(false)
  const [activeReport, setActiveReport] = useState<string | null>(null)
  const [filterForm, setFilterForm] = useState({ dateFrom: '', dateTo: '', format: 'csv' as 'csv' | 'json' | 'pdf' })

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['reports-stats'],
    queryFn: getDashboardStats,
  })

  const { data: causasObito, isLoading: causasLoading } = useQuery({
    queryKey: ['reports-causas'],
    queryFn: getCausasObito,
  })

  const { data: ocupacaoProvincial, isLoading: ocupacaoLoading } = useQuery({
    queryKey: ['reports-ocupacao'],
    queryFn: getOcupacaoProvincial,
  })

  const handleGenerate = (key: string) => {
    setActiveReport(key)
    setFilterForm({ dateFrom: '', dateTo: '', format: 'csv' })
    setShowFilter(true)
  }

  const handleDirectExport = (key: string) => {
    const fetcher = REPORT_FETCHERS[key]
    if (fetcher) fetcher('csv')
    else toast.success(`Relatório "${key}" gerado com sucesso`)
  }

  const handleConfirmReport = async () => {
    if (!activeReport) return
    const fetcher = REPORT_FETCHERS[activeReport]
    if (fetcher) {
      const fmt = filterForm.format === 'pdf' ? 'csv' : filterForm.format
      await fetcher(fmt)
    } else {
      toast.success(`Relatório "${activeReport}" gerado com sucesso`)
    }
    setShowFilter(false)
    setActiveReport(null)
  }

  const renderTabs = () => (
    <div className="flex gap-1 p-1 bg-surface-container-high dark:bg-surface-container-high rounded-xl mb-6 overflow-x-auto">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => navigate(`/reports?view=${tab.id}`)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
            activeTab === tab.id
              ? 'bg-surface-container-lowest text-primary shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Icon name={tab.icon} className="text-base" />
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  )

  const renderVisaoGeral = () => {
    if (statsLoading) {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-surface-container-high rounded-xl animate-pulse" />
          ))}
        </div>
      )
    }

    const s = stats || { totalCorpos: 0, vagasDisponiveis: 0, autopsiasPendentes: 0, permanenciaMedia: 0, ocupacaoPercent: 0, totalPosicoes: 0, posicoesOcupadas: 0 }

    const metrics = [
      {
        icon: 'person_remove',
        iconBg: 'bg-primary/10',
        iconColor: 'text-primary',
        label: 'Corpos em Conservação',
        value: s.totalCorpos,
        status: `${s.totalCorpos} total`,
        barColor: 'bg-primary',
        barWidth: '100%',
      },
      {
        icon: 'meeting_room',
        iconBg: 'bg-status-available/10 dark:bg-status-available/20',
        iconColor: 'text-status-available',
        label: 'Vagas Disponíveis',
        value: s.vagasDisponiveis,
        status: s.vagasDisponiveis < 5 ? 'Crítico' : 'Disponível',
        statusClass: s.vagasDisponiveis < 5 ? 'text-error' : 'text-status-available',
        barColor: 'bg-status-available',
        barWidth: `${s.ocupacaoPercent}%`,
      },
      {
        icon: 'biotech',
        iconBg: 'bg-status-overcapacity/10 dark:bg-status-overcapacity/20',
        iconColor: 'text-status-overcapacity',
        label: 'Autópsias Pendentes',
        value: s.autopsiasPendentes,
        status: s.autopsiasPendentes > 3 ? 'Urgente' : s.autopsiasPendentes > 0 ? 'Pendente' : 'Normal',
        statusClass: s.autopsiasPendentes > 3 ? 'text-error' : s.autopsiasPendentes > 0 ? 'text-status-overcapacity' : 'text-status-available',
        barColor: 'bg-status-overcapacity',
        barWidth: `${Math.min((s.autopsiasPendentes / 5) * 100, 100)}%`,
      },
      {
        icon: 'schedule',
        iconBg: 'bg-primary/10 dark:bg-primary/20',
        iconColor: 'text-primary',
        label: 'Permanência Média',
        value: `${s.permanenciaMedia > 0 ? s.permanenciaMedia : 0}`,
        unit: 'dias',
        status: s.permanenciaMedia <= 3 ? 'Normal' : s.permanenciaMedia <= 7 ? 'Atenção' : 'Alto',
        statusClass: s.permanenciaMedia <= 3 ? 'text-status-available' : s.permanenciaMedia <= 7 ? 'text-status-overcapacity' : 'text-error',
        barColor: 'bg-primary',
        barWidth: `${Math.min((s.permanenciaMedia / 10) * 100, 100)}%`,
      },
    ]

    return (
      <>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          {metrics.map((m) => (
            <div key={m.label} className="bg-surface-container-lowest shadow-sm p-6 rounded-xl border border-outline-variant transition-transform hover:-translate-y-1">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 ${m.iconBg} ${m.iconColor} rounded-xl`}>
                  <Icon name={m.icon} className="text-xl" />
                </div>
                <span className={`text-xs font-medium ${m.statusClass || 'text-on-surface-variant'}`}>{m.status}</span>
              </div>
              <h3 className="text-xs text-on-surface-variant uppercase tracking-wider">{m.label}</h3>
              <p className="text-3xl font-bold text-on-surface mt-2">
                {m.value}{m.unit ? <span className="text-sm font-normal text-on-surface-variant ml-1">{m.unit}</span> : ''}
              </p>
              <div className="mt-4 w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                <div className={`h-full ${m.barColor} rounded-full`} style={{ width: m.barWidth }} />
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <div className="p-5 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-secondary/10 dark:bg-secondary/20 text-secondary">
                <Icon name="science" className="text-2xl" />
              </div>
              <div>
                <p className="text-xs text-on-surface-variant uppercase tracking-wider">Total Autópsias</p>
                <p className="text-2xl font-bold text-on-surface">{stats?.autopsiasPendentes ?? 0}</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="p-5 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-status-maintenance/20 text-status-maintenance">
                <Icon name="lock" className="text-2xl" />
              </div>
              <div>
                <p className="text-xs text-on-surface-variant uppercase tracking-wider">Bloqueios</p>
                <p className="text-2xl font-bold text-on-surface">{stats?.posicoesOcupadas ?? 0}</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="p-5 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-status-available/10 dark:bg-status-available/20 text-status-available">
                <Icon name="check_circle" className="text-2xl" />
              </div>
              <div>
                <p className="text-xs text-on-surface-variant uppercase tracking-wider">Taxa Ocupação</p>
                <p className="text-2xl font-bold text-on-surface">{stats?.ocupacaoPercent ?? 0}%</p>
              </div>
            </div>
          </Card>
        </div>
      </>
    )
  }

  const renderOcupacao = () => {
    if (ocupacaoLoading) {
      return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-44 bg-surface-container-high rounded-xl animate-pulse" />)}</div>
    }

    const data = ocupacaoProvincial || []

    if (data.length === 0) {
      return (
        <Card>
          <div className="p-12 text-center">
            <Icon name="location_off" className="text-5xl text-on-surface-variant/50 mb-3" />
            <p className="text-on-surface-variant">Sem dados de ocupação provincial</p>
          </div>
        </Card>
      )
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.map((prov, idx) => {
          const nivelColor = prov.nivel === 'critico'
            ? 'border-error bg-error/10 dark:bg-error/20'
            : prov.nivel === 'alerta'
            ? 'border-status-overcapacity bg-status-overcapacity/10 dark:bg-status-overcapacity/20'
            : 'border-status-available bg-status-available/10 dark:bg-status-available/20'

          const badgeColor = prov.nivel === 'critico'
            ? 'bg-error/20 text-error dark:bg-error/30'
            : prov.nivel === 'alerta'
            ? 'bg-status-overcapacity/20 text-status-overcapacity dark:bg-status-overcapacity/30'
            : 'bg-status-available/20 text-status-available dark:bg-status-available/30'

          const barColor = prov.nivel === 'critico'
            ? 'bg-error'
            : prov.nivel === 'alerta'
            ? 'bg-status-overcapacity'
            : 'bg-status-available'

          return (
            <div key={idx} className={`rounded-xl border-2 p-5 ${nivelColor}`}>
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-base font-bold text-on-surface">{prov.provincia}</h3>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${badgeColor}`}>
                  {prov.nivel === 'critico' ? 'CRÍTICO' : prov.nivel === 'alerta' ? 'ALERTA' : 'LIVRE'}
                </span>
              </div>
              <div className="space-y-2 mb-3">
                <div className="flex justify-between text-sm">
                  <span className="text-on-surface-variant">Ocupação:</span>
                  <span className="font-bold text-on-surface">{prov.ocupacao}%</span>
                </div>
                <div className="w-full bg-outline-variant/30 rounded-full h-2 overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${prov.ocupacao}%` }} />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  const renderCausasObito = () => {
    if (causasLoading) {
      return <div className="h-64 bg-surface-container-high rounded-xl animate-pulse" />
    }

    const topCausas = (causasObito || []).slice(0, 8)
    const maxValor = topCausas.length > 0 ? Math.max(...topCausas.map((c) => c.total)) : 1

    if (topCausas.length === 0) {
      return (
        <Card>
          <div className="p-12 text-center">
            <Icon name="bar_chart" className="text-5xl text-on-surface-variant/50 mb-3" />
            <p className="text-on-surface-variant">Sem dados de causas de óbito</p>
          </div>
        </Card>
      )
    }

    return (
      <div className="space-y-6">
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-bold text-on-surface mb-6">Causas de Óbito — Top 8</h3>
            <div className="space-y-4">
              {topCausas.map((causa, idx) => {
                const largura = (causa.total / maxValor) * 100
                const barColors = [
                  'bg-primary', 'bg-status-occupied', 'bg-status-available', 'bg-secondary',
                  'bg-tertiary', 'bg-status-maintenance', 'bg-error/50', 'bg-secondary/70',
                ]
                return (
                  <div key={idx}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-on-surface truncate mr-2">{causa.categoria}</span>
                      <span className="text-sm font-bold text-on-surface shrink-0">{causa.total} ({causa.porcentagem}%)</span>
                    </div>
                    <div className="w-full h-3 bg-surface-container-high rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColors[idx % barColors.length]}`}
                        style={{ width: `${largura}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {topCausas.slice(0, 4).map((causa, idx) => {
            const coresClasses = ['text-primary', 'text-status-occupied', 'text-status-available', 'text-secondary']
            return (
              <Card key={idx}>
                <div className="p-4 text-center">
                  <p className={`text-3xl font-bold ${coresClasses[idx]}`}>{causa.porcentagem}%</p>
                  <p className="text-xs text-on-surface-variant mt-1 truncate">{causa.categoria}</p>
                </div>
              </Card>
            )
          })}
        </div>
      </div>
    )
  }

  const renderExportar = () => {
    const cards: ReportCard[] = [
      { key: 'occupation', reportKey: 'Ocupação de Câmaras', icon: 'inventory_2', iconColor: 'text-primary', title: 'Ocupação', subtitle: 'Câmaras e posições', metric: `${stats?.ocupacaoPercent ?? 0}%`, metricLabel: 'taxa ocupação', roles: ['admin', 'administrativo', 'recepcionista', 'tecnico', 'financeiro'], action: () => handleGenerate('Ocupação de Câmaras') },
      { key: 'autopsies', reportKey: 'Autópsias Realizadas', icon: 'science', iconColor: 'text-secondary', title: 'Autópsias', subtitle: 'Procedimentos realizados', metric: `${stats?.autopsiasPendentes ?? 0}`, metricLabel: 'total autópsias', roles: ['admin', 'medico', 'administrativo'], action: () => handleGenerate('Autópsias Realizadas') },
      { key: 'blocks', reportKey: 'Bloqueios', icon: 'lock', iconColor: 'text-status-maintenance', title: 'Bloqueios', subtitle: 'Bloqueios judiciais ativos', roles: ['admin', 'policia', 'administrativo'], action: () => handleGenerate('Bloqueios') },
      { key: 'releases', reportKey: 'Liberações', icon: 'check_circle', iconColor: 'text-status-available', title: 'Liberações', subtitle: 'Saídas autorizadas', roles: ['admin', 'administrativo', 'funeraria'], action: () => handleGenerate('Liberações') },
      { key: 'financial', reportKey: 'Financeiro Detalhado', icon: 'payments', iconColor: 'text-tertiary', title: 'Financeiro Detalhado', subtitle: 'Serviços, taxas, emissão', roles: ['admin', 'financeiro'], action: () => handleGenerate('Financeiro Detalhado') },
      { key: 'movements', reportKey: 'Movimentos', icon: 'swap_vert', iconColor: 'text-primary/70', title: 'Movimentos', subtitle: 'Entradas e saídas período', metric: `${stats?.totalCorpos ?? 0}`, metricLabel: 'corpos registados', roles: ['admin', 'administrativo', 'recepcionista', 'financeiro'], action: () => handleGenerate('Movimentos') },
    ]

    const visibleCards = cards.filter((c) => c.roles.includes(role || ''))

    if (visibleCards.length === 0) {
      return (
        <Card>
          <div className="p-12 text-center">
            <Icon name="file_download" className="text-5xl text-on-surface-variant/30 mb-3" />
            <p className="text-on-surface-variant">Nenhum relatório disponível para o seu perfil</p>
          </div>
        </Card>
      )
    }

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visibleCards.map((c) => (
            <Card key={c.key}>
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Icon name={c.icon} className={`text-3xl ${c.iconColor}`} />
                  <div>
                    <h2 className="text-lg font-semibold text-on-surface">{c.title}</h2>
                    <p className="text-sm text-on-surface-variant">{c.subtitle}</p>
                  </div>
                </div>
                {c.metric && (
                  <p className="text-3xl font-bold text-on-surface">{c.metric} <span className="text-sm font-normal text-on-surface-variant">{c.metricLabel}</span></p>
                )}
                {!c.metric && <p className="text-sm text-on-surface-variant mb-4">Módulo em desenvolvimento</p>}
                <div className="flex gap-2 mt-4">
                  <button onClick={c.action}
                    className="flex-1 px-4 py-2 bg-primary text-on-primary text-sm rounded-lg hover:bg-primary/90">
                    Configurar
                  </button>
                  <button onClick={() => handleDirectExport(c.reportKey)}
                    className="px-4 py-2 bg-surface-container-lowest border border-outline-variant text-on-surface text-sm rounded-lg hover:bg-surface-container-low"
                    title="Exportar agora em CSV">
                    <Icon name="download" className="text-lg" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
        <p className="text-xs text-on-surface-variant text-center">O botão <Icon name="download" className="text-sm inline" /> descarrega CSV imediatamente. "Configurar" permite escolher formato e período.</p>
      </div>
    )
  }

  if (statsLoading && activeTab === 'visao-geral') {
    return (
      <>
        <h1 className="text-on-surface text-4xl font-black leading-tight tracking-[-0.033em]">Relatórios & Estatísticas</h1>
        <p className="text-on-surface-variant text-sm mt-1 mb-6">Métricas e estatísticas da morgue</p>
        {renderTabs()}
        {renderVisaoGeral()}
      </>
    )
  }

  return (
    <>
      <h1 className="text-on-surface text-4xl font-black leading-tight tracking-[-0.033em]">Relatórios & Estatísticas</h1>
      <p className="text-on-surface-variant text-sm mt-1 mb-6">Métricas e estatísticas da morgue</p>

      {renderTabs()}

      {activeTab === 'visao-geral' && renderVisaoGeral()}
      {activeTab === 'ocupacao' && renderOcupacao()}
      {activeTab === 'causas-obito' && renderCausasObito()}
      {activeTab === 'exportar' && renderExportar()}

      <Modal open={showFilter} onClose={() => setShowFilter(false)} title={`Exportar: ${activeReport}`}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-on-surface mb-1">Período De</label>
            <input type="date" value={filterForm.dateFrom} onChange={(e) => setFilterForm({ ...filterForm, dateFrom: e.target.value })}
              className="w-full border border-outline-variant rounded-lg px-3 py-2 bg-surface-container-lowest text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-on-surface mb-1">Período Até</label>
            <input type="date" value={filterForm.dateTo} onChange={(e) => setFilterForm({ ...filterForm, dateTo: e.target.value })}
              className="w-full border border-outline-variant rounded-lg px-3 py-2 bg-surface-container-lowest text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-on-surface mb-1">Formato</label>
            <select value={filterForm.format} onChange={(e) => setFilterForm({ ...filterForm, format: e.target.value as 'csv' | 'json' | 'pdf' })}
              className="w-full border border-outline-variant rounded-lg px-3 py-2 bg-surface-container-lowest text-sm">
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setShowFilter(false)}
              className="flex-1 px-4 py-2 border border-outline-variant text-on-surface rounded-lg text-sm hover:bg-surface-container-low">Cancelar</button>
            <button onClick={handleConfirmReport}
              className="flex-1 px-4 py-2 bg-primary text-on-primary rounded-lg text-sm hover:bg-primary/90">Exportar</button>
          </div>
        </div>
      </Modal>
    </>
  )
}

