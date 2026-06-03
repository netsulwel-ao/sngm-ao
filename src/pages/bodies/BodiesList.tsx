import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { getCadaveres } from '../../services/body.service'
import { getCamaras } from '../../services/chamber.service'
import type { Cadaver, Camara } from '../../types'
import { Card } from '../../components/common/Card'
import { Table, type Column } from '../../components/common/Table'
import { Pagination } from '../../components/common/Pagination'
import { EmptyState } from '../../components/common/EmptyState'
import { StatusBadge } from '../../components/common/StatusBadge'
import { Modal } from '../../components/common/Modal'
import { ConnectionError } from '../../components/common/ConnectionError'
import { Icon } from '../../components/common/Icon'
import { useAuthStore } from '../../store/authStore'
import { formatDate } from '../../utils/formatters'
import toast from 'react-hot-toast'

export function BodiesList() {
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [data, setData] = useState<Cadaver[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [origin, setOrigin] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [gender, setGender] = useState('')
  const [identified, setIdentified] = useState('')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [allocChambers, setAllocChambers] = useState<Camara[]>([])
  const [allocBodyId, setAllocBodyId] = useState<string | null>(null)
  const [allocChamberId, setAllocChamberId] = useState('')
  const [allocPosition, setAllocPosition] = useState('')

  const [sortKey, setSortKey] = useState<string>('dataHoraEntrada')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const [exporting, setExporting] = useState(false)

  const fetchData = () => {
    setLoading(true); setError(null)
    const params: any = { page, limit: 15 }
    if (status) params.statusProcesso = status
    if (search) params.search = search
    if (origin) params.proveniencia = origin
    if (dateFrom) params.dateFrom = dateFrom
    if (dateTo) params.dateTo = dateTo
    if (gender) params.sexo = gender
    if (identified) params.estadoIdentificacao = identified === 'true' ? 'identificado' : 'nao_identificado'
    getCadaveres(params)
      .then((res) => { setData(res.data); setTotal(res.pagination?.total || 0) })
      .catch((err) => setError(err.response?.data?.error || 'Erro de ligação ao servidor'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (searchParams.get('busca') === '1') setShowAdvanced(true)
  }, [searchParams])

  useEffect(() => { fetchData() }, [page, status, origin, dateFrom, dateTo, gender, identified, sortKey, sortDir])

  const handleSearch = () => { setPage(1); fetchData() }

  const toggleSelect = (id: string) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id); else next.add(id)
    setSelected(next)
  }

  const toggleSelectAll = () => {
    if (selected.size === data.length) setSelected(new Set())
    else setSelected(new Set(data.map((b) => b.id)))
  }

  const handleSort = (key: string) => {
    if (sortKey === key) setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const handleBulkAction = async (action: string) => {
    if (selected.size === 0) return
    if (action === 'export') {
      setExporting(true)
      setTimeout(() => { toast.success(`${selected.size} registos exportados (demo)`); setExporting(false) }, 1000)
    } else if (action === 'schedule') {
      toast.success(`${selected.size} autópsias agendadas (demo)`)
    } else if (action === 'block') {
      toast.success(`${selected.size} corpo(s) bloqueado(s) (demo)`)
    }
    setSelected(new Set())
  }

  const SortHeader = ({ label, sortKey: k }: { label: string; sortKey: string }) => (
    <button onClick={() => handleSort(k)} className="flex items-center gap-1 group">
      {label}
      <Icon name={sortKey === k ? (sortDir === 'asc' ? 'expand_less' : 'expand_more') : 'unfold_more'} className={`text-base opacity-0 group-hover:opacity-100 transition-opacity ${sortKey === k ? 'opacity-100' : ''}`} />
    </button>
  )

  const columns: Column<Cadaver>[] = [
    {
      key: 'select', header: (
        <input type="checkbox" checked={selected.size === data.length && data.length > 0}
          onChange={toggleSelectAll} className="rounded border-gray-300 text-primary focus:ring-primary" />
      ), render: (b) => (
        <input type="checkbox" checked={selected.has(b.id)} onChange={() => toggleSelect(b.id)}
          className="rounded border-gray-300 text-primary focus:ring-primary" />
      ), className: 'w-10'
    },
    { key: 'idUnicoNacional', header: <SortHeader label="Código" sortKey="idUnicoNacional" />, render: (b) => <span className="font-mono font-medium text-gray-900 dark:text-white">{b.idUnicoNacional}</span> },
    { key: 'nome', header: <SortHeader label="Nome" sortKey="nome" />, render: (b) => b.nome || <span className="text-gray-400 italic">Não identificado</span> },
    { key: 'statusProcesso', header: <SortHeader label="Estado" sortKey="statusProcesso" />, render: (b) => <StatusBadge status={b.statusProcesso} /> },
    {
      key: 'gaveta', header: 'Posição', render: (b) => b.gaveta
        ? <span className="text-sm">{b.gaveta.camara?.numero}/{b.gaveta.numero}</span>
        : <span className="text-gray-400 text-sm">-</span>
    },
    {
      key: 'permanencia', header: <SortHeader label="Permanência" sortKey="dataHoraEntrada" />, render: (b) => {
        const start = new Date(b.dataHoraEntrada || b.createdAt)
        const days = Math.floor((Date.now() - start.getTime()) / 86400000)
        const color = days > 30 ? 'text-red-600' : days > 7 ? 'text-yellow-600' : 'text-green-600'
        return <span className={`text-sm font-medium ${color}`}>{days}d</span>
      }
    },
    {
      key: 'bloqueioJudicial', header: 'Bloqueio', render: (b) => {
        if (!b.bloqueioJudicial) return <span className="text-gray-400 text-sm">-</span>
        return (
          <div className="relative group">
            <span className="inline-flex items-center gap-1 text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded cursor-default">
              <Icon name="block" className="text-sm" />Sim
            </span>
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 text-xs bg-gray-900 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none shadow-lg">
              Bloqueio judicial ativo
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
            </div>
          </div>
        )
      }
    },
    { key: 'proveniencia', header: <SortHeader label="Origem" sortKey="proveniencia" />, render: (b) => b.proveniencia || '-' },
    { key: 'dataHoraEntrada', header: <SortHeader label="Data Entrada" sortKey="dataHoraEntrada" />, render: (b) => formatDate(b.dataHoraEntrada || b.createdAt) },
    {
      key: 'id', header: '', render: (b) => (
        <div className="relative">
          <button onClick={() => setOpenMenuId(openMenuId === b.id ? null : b.id)}
            className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
            <Icon name="more_vert" className="text-lg text-gray-500" />
          </button>
          {openMenuId === b.id && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)} />
              <div className="absolute right-0 top-8 z-20 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 min-w-[160px]">
                <button onClick={() => { navigate(`/bodies/${b.id}`); setOpenMenuId(null) }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
                  <Icon name="visibility" className="text-base" />Ver Detalhes
                </button>
                {(user?.perfil === 'Administrador Local' || user?.perfil === 'Recepcionista' || user?.perfil === 'Técnico de Morgue') && (
                  <button onClick={async () => { setOpenMenuId(null); setAllocBodyId(b.id); try { const res = await getCamaras({ limit: 100 }); if (Array.isArray(res)) setAllocChambers(res) } catch { toast.error('Erro ao carregar câmaras') }; setAllocChamberId(''); setAllocPosition('') }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
                    <Icon name="ac_unit" className="text-base" />Alocar à Câmara
                  </button>
                )}
                {(user?.perfil === 'Administrador Local' || user?.perfil === 'Recepcionista') && (
                  <button onClick={() => { navigate(`/bodies/${b.id}/edit`); setOpenMenuId(null) }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
                    <Icon name="edit" className="text-base" />Editar
                  </button>
                )}
                {user?.perfil === 'Administrador Local' && (
                  <button onClick={() => { setOpenMenuId(null); toast.success('Corpo removido (demo)') }}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2">
                    <Icon name="delete" className="text-base" />Remover
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      ), className: 'text-right w-12'
    },
  ]

  if (error) return <ConnectionError message={error} onRetry={fetchData} />

  return (
    <>
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-gray-900 dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">Gestão de Corpos</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{total} corpo(s) registado(s)</p>
        </div>
        <div className="flex gap-2">
          {selected.size > 0 && (
            <span className="text-sm text-gray-500 self-center">{selected.size} selecionado(s)</span>
          )}
          {(user?.perfil === 'Administrador Local' || user?.perfil === 'Recepcionista') && (
            <Link to="/bodies/entry" className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
              <Icon name="add" className="text-xl" />
              <span className="text-sm font-medium">Novo Registo</span>
            </Link>
          )}
        </div>
      </div>

      {selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-3 mt-4 p-3 bg-primary/5 border border-primary/20 rounded-lg">
          <span className="text-sm font-medium text-primary">{selected.size} selecionado(s)</span>
          <button onClick={() => handleBulkAction('export')} disabled={exporting}
            className="px-3 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 flex items-center gap-1">
            <Icon name="download" className="text-base" />Exportar
          </button>
          <button onClick={() => handleBulkAction('schedule')}
            className="px-3 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 flex items-center gap-1">
            <Icon name="calendar_month" className="text-base" />Agendar Autópsia
          </button>
          <button onClick={() => handleBulkAction('block')}
            className="px-3 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 flex items-center gap-1">
            <Icon name="block" className="text-base" />Bloquear
          </button>
          <button onClick={() => setSelected(new Set())}
            className="px-3 py-1.5 text-sm text-gray-500 hover:text-gray-700">Limpar</button>
        </div>
      )}

      <Card className="p-6 mt-4">
        <div className="flex flex-wrap gap-4 mb-4">
          <input placeholder="Pesquisar por código ou nome..." value={search}
            onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1 min-w-[200px] rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:ring-primary/50 focus:border-primary/50" />
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm">
            <option value="">Todos os estados</option>
            <option value="entrada">Entrada</option>
            <option value="em_camara">Em Câmara</option>
            <option value="em_autopsia">Em Autópsia</option>
            <option value="liberado">Liberado</option>
            <option value="saiu">Saiu</option>
          </select>
          <button onClick={() => setShowAdvanced(!showAdvanced)}
            className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg flex items-center gap-1">
            <Icon name="tune" className="text-lg" />
            {showAdvanced ? 'Menos Filtros' : 'Mais Filtros'}
          </button>
          <button onClick={handleSearch}
            className="px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary/90 flex items-center gap-1">
            <Icon name="search" className="text-lg" />Filtrar
          </button>
        </div>

        {showAdvanced && (
          <div className="flex flex-wrap gap-4 mb-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
            <select value={origin} onChange={(e) => setOrigin(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm">
              <option value="">Todas origens</option>
              <option>Hospital</option>
              <option>Via Pública</option>
              <option>Domicílio</option>
              <option>Instituto Médico Legal</option>
              <option>Outro</option>
            </select>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm" placeholder="Data início" />
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm" placeholder="Data fim" />
            <select value={gender} onChange={(e) => setGender(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm">
              <option value="">Todos os sexos</option>
              <option value="Masculino">Masculino</option>
              <option value="Feminino">Feminino</option>
              <option value="Indeterminado">Indeterminado</option>
            </select>
            <select value={identified} onChange={(e) => setIdentified(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm">
              <option value="">Todos</option>
              <option value="true">Identificados</option>
              <option value="false">Não identificados</option>
            </select>
            <button onClick={() => { setOrigin(''); setDateFrom(''); setDateTo(''); setGender(''); setIdentified(''); setPage(1) }}
              className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700">Limpar filtros</button>
          </div>
        )}

        {loading ? (
          <div className="animate-pulse space-y-3">{[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-10 bg-gray-200 dark:bg-gray-700 rounded" />)}</div>
        ) : data.length === 0 ? (
          <EmptyState icon="inventory_2" title="Nenhum corpo encontrado" description="Tente alterar os filtros ou registar um novo corpo." />
        ) : (
          <Table columns={columns} data={data} keyExtractor={(b) => b.id} />
        )}
      </Card>
      <Pagination page={page} limit={15} total={total} onPageChange={setPage} />

      {/* <Modal open={!!allocBodyId} onClose={() => setAllocBodyId(null)} title="Alocar Corpo à Câmara">
        <div className="space-y-4">
          {allocChambers.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">Nenhuma câmara com posições livres</p>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">Câmara</label>
                <select value={allocChamberId} onChange={(e) => { setAllocChamberId(e.target.value); setAllocPosition('') }}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm">
                  <option value="">Selecione uma câmara</option>
                  {allocChambers.filter((c) => c.status === 'ativa' && c.gavetas?.some((g) => g.status === 'livre')).map((c) => {
                    const livres = c.gavetas?.filter((g) => g.status === 'livre').length || 0
                    return <option key={c.id} value={c.id}>{c.numero} ({livres} livre(s))</option>
                  })}
                </select>
              </div>
              {allocChamberId && (
                <div>
                  <label className="block text-sm font-medium mb-1">Posição</label>
                  <div className="flex flex-wrap gap-2">
                    {allocChambers.find((c) => c.id === allocChamberId)?.gavetas?.filter((g) => g.status === 'livre').map((g) => (
                      <button key={g.numero} onClick={() => setAllocPosition(g.numero)}
                        className={`px-3 py-1.5 text-sm font-mono rounded-lg border-2 transition-all ${allocPosition === g.numero ? 'bg-primary text-white border-primary' : 'bg-green-50 text-green-700 border-green-300 hover:bg-green-100'}`}>
                        {g.numero}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button onClick={() => setAllocBodyId(null)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg">Cancelar</button>
                <button onClick={async () => {
                  if (!allocBodyId || !allocChamberId || !allocPosition) return
                  try {
                    // await updateChamberPosition(allocChamberId, allocPosition, allocBodyId)
                    toast.success('Corpo alocado com sucesso')
                    setAllocBodyId(null)
                    fetchData()
                  } catch (err: any) { toast.error(err.response?.data?.error || 'Erro ao alocar') }
                }} disabled={!allocChamberId || !allocPosition}
                  className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50">Confirmar Alocação</button>
              </div>
            </>
          )}
        </div>
      </Modal> */}
    </>
  )
}
