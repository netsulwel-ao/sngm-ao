import { useState, useEffect } from 'react'
import { api } from '../../services/api'
import type { AuditLog } from '../../types'
import { Card } from '../../components/common/Card'
import { Pagination } from '../../components/common/Pagination'
import { EmptyState } from '../../components/common/EmptyState'
import { ConnectionError } from '../../components/common/ConnectionError'
import { Icon } from '../../components/common/Icon'
import { formatDateTime } from '../../utils/formatters'

const ACTION_COLORS: Record<string, string> = {
  criar: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  atualizar: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  remover: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  login: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  logout: 'bg-surface-container-high text-on-surface dark:text-on-surface-variant/30',
  autorizar: 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400',
  rejeitar: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  complete: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  toggle: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
}

const ACTION_ICONS: Record<string, string> = {
  criar: 'add_circle',
  atualizar: 'edit',
  remover: 'delete',
  login: 'login',
  logout: 'logout',
  autorizar: 'check_circle',
  rejeitar: 'cancel',
  complete: 'done_all',
  toggle: 'toggle_on',
}

export function Audit() {
  const [data, setData] = useState<AuditLog[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [expandId, setExpandId] = useState<string | null>(null)
  const [filters, setFilters] = useState({ action: '', entity: '', dateFrom: '', dateTo: '' })
  const [viewMode, setViewMode] = useState<'table' | 'timeline'>('timeline')

  const fetchData = () => {
    setLoading(true)
    setError(null)
    const params: any = { page, limit: 30 }
    if (filters.action) params.action = filters.action
    if (filters.entity) params.entity = filters.entity
    if (filters.dateFrom) params.dateFrom = filters.dateFrom
    if (filters.dateTo) params.dateTo = filters.dateTo
    api.get('/logs-auditoria/morgue', { params })
      .then((res) => { setData(res.data.data); setTotal(res.data.total) })
      .catch((err) => setError(err.response?.data?.message || err.response?.data?.error || 'Erro de ligação ao servidor'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [page, filters])

  return (
    <>
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-on-surface text-4xl font-black leading-tight tracking-[-0.033em]">Auditoria</h1>
          <p className="text-on-surface-variant text-sm mt-1">{total} registo(s)</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setViewMode('table')} className={`px-3 py-2 text-sm rounded-lg ${viewMode === 'table' ? 'bg-primary text-white' : 'border border-outline-variant text-on-surface-variant'}`}>Tabela</button>
          <button onClick={() => setViewMode('timeline')} className={`px-3 py-2 text-sm rounded-lg ${viewMode === 'timeline' ? 'bg-primary text-white' : 'border border-outline-variant text-on-surface-variant'}`}>Timeline</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 my-4">
        <select value={filters.action} onChange={(e) => { setFilters({ ...filters, action: e.target.value }); setPage(1) }}
          className="border border-outline-variant rounded-lg px-3 py-2 text-sm bg-surface-container-lowest">
          <option value="">Todas as ações</option>
          {Object.keys(ACTION_COLORS).map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select value={filters.entity} onChange={(e) => { setFilters({ ...filters, entity: e.target.value }); setPage(1) }}
          className="border border-outline-variant rounded-lg px-3 py-2 text-sm bg-surface-container-lowest">
          <option value="">Todas as entidades</option>
          <option value="body">Corpo</option>
          <option value="user">Utilizador</option>
          <option value="chamber">Câmara</option>
          <option value="autopsy">Autópsia</option>
          <option value="release">Liberação</option>
          <option value="block">Bloqueio</option>
          <option value="document">Documento</option>
          <option value="family">Familiar</option>
          <option value="belonging">Pertence</option>
          <option value="movement">Movimento</option>
        </select>
        <input type="date" value={filters.dateFrom} onChange={(e) => { setFilters({ ...filters, dateFrom: e.target.value }); setPage(1) }}
          className="border border-outline-variant rounded-lg px-3 py-2 text-sm bg-surface-container-lowest" />
        <input type="date" value={filters.dateTo} onChange={(e) => { setFilters({ ...filters, dateTo: e.target.value }); setPage(1) }}
          className="border border-outline-variant rounded-lg px-3 py-2 text-sm bg-surface-container-lowest" />
        {(filters.action || filters.entity || filters.dateFrom || filters.dateTo) && (
          <button onClick={() => { setFilters({ action: '', entity: '', dateFrom: '', dateTo: '' }); setPage(1) }}
            className="px-3 py-2 text-sm text-on-surface-variant hover:text-on-surface">Limpar</button>
        )}
      </div>

      {error ? <ConnectionError message={error} onRetry={fetchData} /> :
      loading ? (
        <div className="animate-pulse space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-16 bg-surface-container-high rounded-xl" />)}</div>
      ) : data.length === 0 ? (
        <EmptyState icon="description" title="Nenhum registo de auditoria" />
      ) : viewMode === 'timeline' ? (
        <div className="relative space-y-0">
          {data.map((log, idx) => {
            const actionKey = Object.keys(ACTION_COLORS).find((k) => log.action?.toLowerCase().includes(k)) || ''
            const colorClass = ACTION_COLORS[actionKey] || 'bg-surface-container-high text-on-surface'
            const icon = ACTION_ICONS[actionKey] || 'info'
            const isLast = idx === data.length - 1
            const changes = log.changes ? (typeof log.changes === 'string' ? log.changes : JSON.stringify(log.changes)) : ''

            return (
              <div key={log.id} className="relative flex gap-4 pb-4">
                {!isLast && <div className="absolute left-5 top-10 bottom-0 w-0.5 bg-outline-variant" />}
                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${colorClass}`}>
                  <Icon name={icon} className="text-xl" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${colorClass}`}>{log.action}</span>
                    <span className="text-xs text-on-surface-variant">{formatDateTime(log.createdAt)}</span>
                    <span className="text-xs text-on-surface-variant">· {log.userId?.slice(-8)}</span>
                  </div>
                  <p className="text-sm text-on-surface">
                    <span className="font-medium">{log.entity}</span>
                    {log.entityId && <span className="text-on-surface-variant ml-1">#{log.entityId.slice(-8)}</span>}
                  </p>
                  {changes && (
                    <button onClick={() => setExpandId(expandId === log.id ? null : log.id)} className="text-xs text-primary hover:text-primary/80 mt-1">
                      {expandId === log.id ? 'Ocultar detalhes' : 'Ver detalhes'}
                    </button>
                  )}
                  {expandId === log.id && changes && (
                    <pre className="mt-2 p-3 bg-surface-container-low rounded-lg text-xs overflow-x-auto text-on-surface-variant max-h-40">{changes}</pre>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-outline-variant">
                  <th className="text-left py-3 px-4 font-medium text-on-surface-variant">Data</th>
                  <th className="text-left py-3 px-4 font-medium text-on-surface-variant">Utilizador</th>
                  <th className="text-left py-3 px-4 font-medium text-on-surface-variant">Ação</th>
                  <th className="text-left py-3 px-4 font-medium text-on-surface-variant">Entidade</th>
                  <th className="text-left py-3 px-4 font-medium text-on-surface-variant">Detalhes</th>
                </tr>
              </thead>
              <tbody>
                {data.map((log) => {
                  const actionKey = Object.keys(ACTION_COLORS).find((k) => log.action?.toLowerCase().includes(k)) || ''
                  const changes = log.changes ? (typeof log.changes === 'string' ? log.changes : JSON.stringify(log.changes)) : ''
                  return (
                    <tr key={log.id} className="border-b border-outline-variant/30 hover:bg-surface-container-low">
                      <td className="py-3 px-4 text-on-surface-variant whitespace-nowrap">{formatDateTime(log.createdAt)}</td>
                      <td className="py-3 px-4 font-mono text-xs">{log.userId?.slice(-8)}</td>
                      <td className="py-3 px-4"><span className={`px-2 py-0.5 rounded text-xs font-medium ${ACTION_COLORS[actionKey] || 'bg-surface-container-high text-on-surface'}`}>{log.action}</span></td>
                      <td className="py-3 px-4">{log.entity}</td>
                      <td className="py-3 px-4 max-w-xs">
                        {changes ? (
                          <button onClick={() => setExpandId(expandId === log.id ? null : log.id)} className="text-primary text-xs hover:underline">
                            {expandId === log.id ? 'Ocultar' : 'Ver'}
                          </button>
                        ) : '-'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      <Pagination page={page} limit={30} total={total} onPageChange={setPage} />
    </>
  )
}

