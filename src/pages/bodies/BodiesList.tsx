import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { getCadaveres, deleteCadaver, alocarCadaver, exportarCadaveres, agendarAutopsias, bloquearCadaveres } from '../../services/body.service'
import { getCamaras } from '../../services/chamber.service'
import { getAllPertences, devolverPertence } from '../../services/belonging.service'
import { getAllFamiliares } from '../../services/familiar.service'
import type { Cadaver, Camara, Pertence, Familiar } from '../../types'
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

const BODY_TABS = [
  { id: 'lista', label: 'Lista de Cadáveres', icon: 'clipboard_list' },
  { id: 'pertences', label: 'Pertences', icon: 'inventory_2' },
  { id: 'devolver', label: 'Devolver Pertences', icon: 'assignment_return' },
  { id: 'familiares', label: 'Familiares', icon: 'family_restroom' },
] as const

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
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [allocChambers, setAllocChambers] = useState<Camara[]>([])
  const [allocBodyId, setAllocBodyId] = useState<string | null>(null)
  const [allocChamberId, setAllocChamberId] = useState('')
  const [allocPosition, setAllocPosition] = useState('')

  const [sortKey, setSortKey] = useState<string>('dataHoraEntrada')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const [exporting, setExporting] = useState(false)

  const activeTab = searchParams.get('view') || 'lista'
  const [pertences, setPertences] = useState<Pertence[]>([])
  const [familiares, setFamiliares] = useState<Familiar[]>([])
  const [loadingBelongings, setLoadingBelongings] = useState(false)
  const [devolverId, setDevolverId] = useState<string | null>(null)
  const [devolverForm, setDevolverForm] = useState({ receptorNome: '', receptorBI: '' })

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

  // Carregar pertences quando a tab muda
  useEffect(() => {
    if (activeTab === 'pertences' || activeTab === 'devolver') {
      setLoadingBelongings(true)
      getAllPertences(activeTab === 'devolver' ? { devolvido: false } : undefined)
        .then(setPertences)
        .catch(() => toast.error('Erro ao carregar pertences'))
        .finally(() => setLoadingBelongings(false))
    } else if (activeTab === 'familiares') {
      setLoadingBelongings(true)
      getAllFamiliares()
        .then(setFamiliares)
        .catch(() => toast.error('Erro ao carregar familiares'))
        .finally(() => setLoadingBelongings(false))
    }
  }, [activeTab])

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
    const ids = Array.from(selected)
    
    try {
      if (action === 'export') {
        setExporting(true)
        await exportarCadaveres(ids, 'csv')
        toast.success(`${selected.size} registos exportados com sucesso`)
      } else if (action === 'schedule') {
        await agendarAutopsias(ids, { prioridade: 'normal' })
        toast.success(`${selected.size} autópsias agendadas com sucesso`)
        fetchData()
      } else if (action === 'block') {
        await bloquearCadaveres(ids, 'Bloqueio em lote via sistema')
        toast.success(`${selected.size} corpo(s) bloqueado(s) com sucesso`)
        fetchData()
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao executar ação')
    } finally {
      setExporting(false)
      setSelected(new Set())
    }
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
          onChange={toggleSelectAll} className="rounded border-outline-variant text-primary focus:ring-primary" />
      ), render: (b) => (
        <input type="checkbox" checked={selected.has(b.id)} onChange={() => toggleSelect(b.id)}
          className="rounded border-outline-variant text-primary focus:ring-primary" />
      ), className: 'w-10'
    },
    { key: 'idUnicoNacional', header: <SortHeader label="Código" sortKey="idUnicoNacional" />, render: (b) => <span className="font-mono font-medium text-on-surface">{b.idUnicoNacional}</span> },
    { key: 'nome', header: <SortHeader label="Nome" sortKey="nome" />, render: (b) => b.nome || <span className="text-on-surface-variant italic">Não identificado</span> },
    { key: 'statusProcesso', header: <SortHeader label="Estado" sortKey="statusProcesso" />, render: (b) => <StatusBadge status={b.statusProcesso} /> },
    {
      key: 'gaveta', header: 'Posição', render: (b) => b.gaveta
        ? <span className="text-sm">{b.gaveta.camara?.numero}/{b.gaveta.numero}</span>
        : <span className="text-on-surface-variant text-sm">-</span>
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
        if (!b.bloqueioJudicial) return <span className="text-on-surface-variant text-sm">-</span>
        return (
          <div className="relative group">
            <span className="inline-flex items-center gap-1 text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded cursor-default">
              <Icon name="block" className="text-sm" />Sim
            </span>
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 text-xs bg-on-surface text-surface-container-lowest rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none shadow-lg">
              Bloqueio judicial ativo
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-on-surface" />
            </div>
          </div>
        )
      }
    },
    { key: 'proveniencia', header: <SortHeader label="Origem" sortKey="proveniencia" />, render: (b) => b.proveniencia || '-' },
    { key: 'dataHoraEntrada', header: <SortHeader label="Data Entrada" sortKey="dataHoraEntrada" />, render: (b) => formatDate(b.dataHoraEntrada || b.createdAt) },
    {
      key: 'actions', header: <span className="sr-only">Ações</span>, render: (b) => {
        const canEdit = user?.perfil === 'Administrador Local' || user?.perfil === 'Administrador Nacional' || user?.perfil === 'Recepcionista'
        const canAlloc = user?.perfil === 'Administrador Local' || user?.perfil === 'Administrador Nacional' || user?.perfil === 'Recepcionista' || user?.perfil === 'Técnico de Morgue'
        const canDelete = user?.perfil === 'Administrador Local' || user?.perfil === 'Administrador Nacional'

        return (
          <div className="flex items-center justify-end gap-1">
            {/* Quick action: View */}
            <button
              onClick={() => navigate(`/bodies/${b.id}`)}
              title="Ver Detalhes"
              className="p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-colors"
            >
              <Icon name="visibility" className="text-[20px]" />
            </button>

            {/* Quick action: Edit */}
            {canEdit && (
              <button
                onClick={() => navigate(`/bodies/${b.id}/edit`)}
                title="Editar"
                className="p-2 rounded-lg text-on-surface-variant hover:text-blue-600 hover:bg-blue-600/10 transition-colors"
              >
                <Icon name="edit" className="text-[20px]" />
              </button>
            )}

            {/* Quick action: Allocate */}
            {canAlloc && !b.gavetaId && (
              <button
                onClick={async () => {
                  setAllocBodyId(b.id)
                  try { const res = await getCamaras({ limit: 100 }); if (Array.isArray(res)) setAllocChambers(res) } catch { toast.error('Erro ao carregar câmaras') }
                  setAllocChamberId(''); setAllocPosition('')
                }}
                title="Alocar à Câmara"
                className="p-2 rounded-lg text-on-surface-variant hover:text-cyan-600 hover:bg-cyan-600/10 transition-colors"
              >
                <Icon name="ac_unit" className="text-[20px]" />
              </button>
            )}

            {/* More actions dropdown */}
            {(canDelete || canAlloc) && (
              <div className="relative">
                <button
                  onClick={() => setOpenMenuId(openMenuId === b.id ? null : b.id)}
                  className="p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                >
                  <Icon name="more_vert" className="text-[20px]" />
                </button>
                {openMenuId === b.id && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setOpenMenuId(null)} />
                    <div className="absolute right-0 top-full mt-1 z-40 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant py-1.5 min-w-[180px] animate-in fade-in slide-in-from-top-1">
                      {canAlloc && b.gavetaId && (
                        <button
                          onClick={async () => {
                            setOpenMenuId(null)
                            setAllocBodyId(b.id)
                            try { const res = await getCamaras({ limit: 100 }); if (Array.isArray(res)) setAllocChambers(res) } catch { toast.error('Erro ao carregar câmaras') }
                            setAllocChamberId(''); setAllocPosition('')
                          }}
                          className="w-full text-left px-4 py-2.5 text-sm text-on-surface hover:hover:bg-surface-container-low flex items-center gap-3"
                        >
                          <Icon name="swap_horiz" className="text-[18px] text-cyan-500" />
                          <span>Mover de Câmara</span>
                        </button>
                      )}
                      {canDelete && (
                        <>
                          <div className="my-1 border-t border-outline-variant/30" />
                          <button
                            onClick={() => { setOpenMenuId(null); setConfirmDeleteId(b.id) }}
                            className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-3"
                          >
                            <Icon name="delete" className="text-[18px]" />
                            <span>Remover</span>
                          </button>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )
      }, className: 'text-right w-[160px]'
    },
  ]

  // ── Tabs ──
  const renderTabs = () => (
    <div className="flex gap-1 p-1 bg-surface-container-high rounded-xl mb-6">
      {BODY_TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => navigate(`/bodies?view=${tab.id}`)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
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

  // ── Vista Pertences ──
  const renderPertences = () => {
    if (loadingBelongings) return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
    if (pertences.length === 0) return (
      <Card><div className="p-8 text-center">
        <Icon name="inventory_2" className="text-4xl text-on-surface-variant/30 mb-2" />
        <p className="text-on-surface-variant">Nenhum pertence registado</p>
      </div></Card>
    )
    return (
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-outline-variant">
                <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Cadáver</th>
                <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Categoria</th>
                <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Descrição</th>
                <th className="text-center py-3 px-4 font-semibold text-on-surface-variant">Qtd</th>
                <th className="text-center py-3 px-4 font-semibold text-on-surface-variant">Estado</th>
                <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Data Registo</th>
              </tr>
            </thead>
            <tbody>
              {pertences.map((p) => (
                <tr key={p.id} className="border-b border-outline-variant/30 hover:bg-surface-container-low">
                  <td className="py-3 px-4">
                    <div className="font-medium text-on-surface">{p.cadaver?.nome || 'Não identificado'}</div>
                    <div className="text-xs text-on-surface-variant">{p.cadaver?.idUnicoNacional}</div>
                  </td>
                  <td className="py-3 px-4 text-on-surface">{p.categoria}</td>
                  <td className="py-3 px-4 text-on-surface">{p.descricao}</td>
                  <td className="py-3 px-4 text-center text-on-surface">{p.quantidade}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.devolvido ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                      {p.devolvido ? 'Devolvido' : 'Em guarda'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-on-surface-variant text-xs">{formatDate(p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    )
  }

  // ── Vista Devolver Pertences ──
  const renderDevolver = () => {
    if (loadingBelongings) return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
    const pendentes = pertences.filter((p) => !p.devolvido)
    if (pendentes.length === 0) return (
      <Card><div className="p-8 text-center">
        <Icon name="check_circle" className="text-4xl text-green-400 mb-2" />
        <p className="text-on-surface-variant">Todos os pertences foram devolvidos</p>
      </div></Card>
    )
    return (
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-outline-variant">
                <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Cadáver</th>
                <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Categoria</th>
                <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Descrição</th>
                <th className="text-center py-3 px-4 font-semibold text-on-surface-variant">Qtd</th>
                <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">QR Saco</th>
                <th className="text-center py-3 px-4 font-semibold text-on-surface-variant">Acção</th>
              </tr>
            </thead>
            <tbody>
              {pendentes.map((p) => (
                <tr key={p.id} className="border-b border-outline-variant/30 hover:bg-surface-container-low">
                  <td className="py-3 px-4">
                    <div className="font-medium text-on-surface">{p.cadaver?.nome || 'Não identificado'}</div>
                    <div className="text-xs text-on-surface-variant">{p.cadaver?.idUnicoNacional}</div>
                  </td>
                  <td className="py-3 px-4 text-on-surface">{p.categoria}</td>
                  <td className="py-3 px-4 text-on-surface">{p.descricao}</td>
                  <td className="py-3 px-4 text-center text-on-surface">{p.quantidade}</td>
                  <td className="py-3 px-4 font-mono text-xs text-on-surface-variant">{p.codigoQRSaco || '-'}</td>
                  <td className="py-3 px-4 text-center">
                    <button onClick={() => { setDevolverId(p.id); setDevolverForm({ receptorNome: '', receptorBI: '' }) }}
                      className="px-3 py-1.5 text-xs font-medium bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
                      Devolver
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    )
  }

  // ── Vista Familiares ──
  const renderFamiliares = () => {
    if (loadingBelongings) return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
    if (familiares.length === 0) return (
      <Card><div className="p-8 text-center">
        <Icon name="family_restroom" className="text-4xl text-on-surface-variant/30 mb-2" />
        <p className="text-on-surface-variant">Nenhum familiar registado</p>
      </div></Card>
    )
    return (
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-outline-variant">
                <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Cadáver</th>
                <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Nome</th>
                <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Nº BI</th>
                <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Telefone</th>
                <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Parentesco</th>
                <th className="text-center py-3 px-4 font-semibold text-on-surface-variant">Declarante</th>
              </tr>
            </thead>
            <tbody>
              {familiares.map((f) => (
                <tr key={f.id} className="border-b border-outline-variant/30 hover:bg-surface-container-low">
                  <td className="py-3 px-4">
                    <div className="font-medium text-on-surface">{f.cadaver?.nome || 'Não identificado'}</div>
                    <div className="text-xs text-on-surface-variant">{f.cadaver?.idUnicoNacional}</div>
                  </td>
                  <td className="py-3 px-4 text-on-surface font-medium">{f.nome}</td>
                  <td className="py-3 px-4 text-on-surface">{f.numeroBI || '-'}</td>
                  <td className="py-3 px-4 text-on-surface">{f.telefone || '-'}</td>
                  <td className="py-3 px-4 text-on-surface">{f.grauParentesco}</td>
                  <td className="py-3 px-4 text-center">
                    {f.declarante ? (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">Sim</span>
                    ) : (
                      <span className="text-on-surface-variant text-xs">Não</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    )
  }

  if (error) return <ConnectionError message={error} onRetry={fetchData} />

  return (
    <>
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-on-surface text-4xl font-black leading-tight tracking-[-0.033em]">
            {activeTab === 'lista' ? 'Gestão de Corpos' : activeTab === 'pertences' ? 'Pertences' : activeTab === 'devolver' ? 'Devolver Pertences' : 'Familiares'}
          </h1>
          <p className="text-on-surface-variant text-sm mt-1">{total} corpo(s) registado(s)</p>
        </div>
        {activeTab === 'lista' && (
          <div className="flex gap-2">
            {selected.size > 0 && (
              <span className="text-sm text-on-surface-variant self-center">{selected.size} selecionado(s)</span>
            )}
            {(user?.perfil === 'Administrador Local' || user?.perfil === 'Administrador Nacional' || user?.perfil === 'Recepcionista') && (
              <Link to="/bodies/entry" className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-xl hover:bg-primary/90 transition-colors shadow-md">
                <Icon name="add" className="text-xl" />
                <span className="font-label-md">Novo Registo</span>
            </Link>
          )}
        </div>
        )}
      </div>

      {renderTabs()}

      {activeTab !== 'lista' ? (
        activeTab === 'pertences' ? renderPertences() :
        activeTab === 'devolver' ? renderDevolver() :
        activeTab === 'familiares' ? renderFamiliares() : null
      ) : (
        <>
          {selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 mt-4 px-4 py-2.5 bg-primary/5 border border-primary/20 rounded-xl">
          <span className="text-sm font-semibold text-primary mr-2">{selected.size} selecionado(s)</span>
          <button onClick={() => handleBulkAction('export')} disabled={exporting}
            className="px-3 py-1.5 text-sm font-medium bg-surface-container-lowest border border-outline-variant rounded-lg hover:bg-surface-container-low flex items-center gap-1.5 transition-colors shadow-sm">
            <Icon name="download" className="text-base" />Exportar
          </button>
          <button onClick={() => handleBulkAction('schedule')}
            className="px-3 py-1.5 text-sm font-medium bg-surface-container-lowest border border-outline-variant rounded-lg hover:bg-surface-container-low flex items-center gap-1.5 transition-colors shadow-sm">
            <Icon name="calendar_month" className="text-base" />Agendar Autópsia
          </button>
          <button onClick={() => handleBulkAction('block')}
            className="px-3 py-1.5 text-sm font-medium bg-surface-container-lowest border border-outline-variant rounded-lg hover:bg-surface-container-low flex items-center gap-1.5 transition-colors shadow-sm">
            <Icon name="block" className="text-base" />Bloquear
          </button>
          <button onClick={() => setSelected(new Set())}
            className="ml-auto px-3 py-1.5 text-sm text-on-surface-variant hover:text-on-surface font-medium">Limpar</button>
        </div>
      )}

      <Card className="p-6 mt-4">
        <div className="flex flex-wrap gap-4 mb-4">
          <input placeholder="Pesquisar por código ou nome..." value={search}
            onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1 min-w-[200px] rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm focus:ring-primary/50 focus:border-primary/50" />
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}
            className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm">
            <option value="">Todos os estados</option>
            <option value="entrada">Entrada</option>
            <option value="em_camara">Em Câmara</option>
            <option value="em_autopsia">Em Autópsia</option>
            <option value="liberado">Liberado</option>
            <option value="saiu">Saiu</option>
          </select>
          <button onClick={() => setShowAdvanced(!showAdvanced)}
            className="px-3 py-2 text-sm text-on-surface-variant hover:text-on-surface border border-outline-variant rounded-lg flex items-center gap-1">
            <Icon name="tune" className="text-lg" />
            {showAdvanced ? 'Menos Filtros' : 'Mais Filtros'}
          </button>
          <button onClick={handleSearch}
            className="px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary/90 flex items-center gap-1">
            <Icon name="search" className="text-lg" />Filtrar
          </button>
        </div>

        {showAdvanced && (
          <div className="flex flex-wrap gap-4 mb-4 p-4 bg-surface-container-low rounded-lg border border-outline-variant">
            <select value={origin} onChange={(e) => setOrigin(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm">
              <option value="">Todas origens</option>
              <option>Hospital</option>
              <option>Via Pública</option>
              <option>Domicílio</option>
              <option>Instituto Médico Legal</option>
              <option>Outro</option>
            </select>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" placeholder="Data início" />
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" placeholder="Data fim" />
            <select value={gender} onChange={(e) => setGender(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm">
              <option value="">Todos os sexos</option>
              <option value="Masculino">Masculino</option>
              <option value="Feminino">Feminino</option>
              <option value="Indeterminado">Indeterminado</option>
            </select>
            <select value={identified} onChange={(e) => setIdentified(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm">
              <option value="">Todos</option>
              <option value="true">Identificados</option>
              <option value="false">Não identificados</option>
            </select>
            <button onClick={() => { setOrigin(''); setDateFrom(''); setDateTo(''); setGender(''); setIdentified(''); setPage(1) }}
              className="px-3 py-2 text-sm text-on-surface-variant hover:text-on-surface">Limpar filtros</button>
          </div>
        )}

        {loading ? (
          <div className="animate-pulse space-y-3">{[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-10 bg-surface-container-high rounded" />)}</div>
        ) : data.length === 0 ? (
          <EmptyState icon="inventory_2" title="Nenhum corpo encontrado" description="Tente alterar os filtros ou registar um novo corpo." />
        ) : (
          <Table columns={columns} data={data} keyExtractor={(b) => b.id} />
        )}
      </Card>
      <Pagination page={page} limit={15} total={total} onPageChange={setPage} />

      <Modal open={!!allocBodyId} onClose={() => setAllocBodyId(null)} title="Alocar Corpo à Câmara">
        <div className="space-y-4">
          {allocChambers.length === 0 ? (
            <p className="text-sm text-on-surface-variant text-center py-4">Nenhuma câmara com posições livres</p>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">Câmara</label>
                <select value={allocChamberId} onChange={(e) => { setAllocChamberId(e.target.value); setAllocPosition('') }}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm">
                  <option value="">Selecione uma câmara</option>
                  {allocChambers.filter((c) => c.status === 'operacional' && c.gavetas?.some((g) => g.status === 'livre')).map((c) => {
                    const livres = c.gavetas?.filter((g) => g.status === 'livre').length || 0
                    return <option key={c.id} value={c.id}>{c.numero} ({livres} livre(s))</option>
                  })}
                </select>
              </div>
              {allocChamberId && (
                <div>
                  <label className="block text-sm font-medium mb-1">Posição (Gaveta)</label>
                  <div className="flex flex-wrap gap-2">
                    {allocChambers.find((c) => c.id === allocChamberId)?.gavetas?.filter((g) => g.status === 'livre').map((g) => (
                      <button key={g.id} onClick={() => setAllocPosition(g.id)}
                        className={`px-3 py-1.5 text-sm font-mono rounded-lg border-2 transition-all ${allocPosition === g.id ? 'bg-primary text-white border-primary' : 'bg-status-available/10 text-status-available border-status-available hover:bg-status-available/20'}`}>
                        {g.numero}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button onClick={() => setAllocBodyId(null)} className="px-4 py-2 text-sm border border-outline-variant rounded-lg">Cancelar</button>
                <button onClick={async () => {
                  if (!allocBodyId || !allocPosition) return
                  try {
                    await alocarCadaver(allocBodyId, allocPosition)
                    toast.success('Corpo alocado com sucesso')
                    setAllocBodyId(null)
                    fetchData()
                  } catch (err: any) { 
                    toast.error(err.response?.data?.message || 'Erro ao alocar') 
                  }
                }} disabled={!allocChamberId || !allocPosition}
                  className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50">Confirmar Alocação</button>
              </div>
            </>
          )}
        </div>
      </Modal>

      <Modal open={!!confirmDeleteId} onClose={() => setConfirmDeleteId(null)} title="Confirmar Remoção" size="sm">
        <div className="space-y-5">
          <div className="flex justify-center">
            <div className="w-14 h-14 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <Icon name="warning" className="text-3xl text-red-600" />
            </div>
          </div>
          <div className="text-center">
            <p className="text-on-surface font-semibold text-lg">Remover este corpo?</p>
            <p className="text-sm text-on-surface-variant mt-1">Esta acção não pode ser revertida. Todos os dados associados serão perdidos.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setConfirmDeleteId(null)}
              className="flex-1 px-4 py-2.5 text-sm font-medium border border-outline-variant rounded-lg hover:bg-surface-container-low transition-colors">
              Cancelar
            </button>
            <button onClick={async () => {
              if (!confirmDeleteId) return
              try {
                await deleteCadaver(confirmDeleteId)
                toast.success('Corpo removido com sucesso')
                setConfirmDeleteId(null)
                fetchData()
              } catch (err: any) {
                toast.error(err.response?.data?.message || 'Erro ao remover corpo')
              }
            }}
              className="flex-1 px-4 py-2.5 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
              Sim, Remover
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal Devolver Pertence */}
      <Modal open={!!devolverId} onClose={() => setDevolverId(null)} title="Devolver Pertence" size="sm">
        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
              <Icon name="assignment_return" className="text-3xl text-primary" />
            </div>
          </div>
          <p className="text-center text-on-surface-variant text-sm">Preencha os dados do receptor</p>
          <input
            placeholder="Nome do receptor"
            value={devolverForm.receptorNome}
            onChange={(e) => setDevolverForm({ ...devolverForm, receptorNome: e.target.value })}
            className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
          />
          <input
            placeholder="Nº BI do receptor"
            value={devolverForm.receptorBI}
            onChange={(e) => setDevolverForm({ ...devolverForm, receptorBI: e.target.value })}
            className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
          />
          <div className="flex gap-3">
            <button onClick={() => setDevolverId(null)}
              className="flex-1 px-4 py-2.5 text-sm font-medium border border-outline-variant rounded-lg hover:bg-surface-container-low">
              Cancelar
            </button>
            <button onClick={async () => {
              if (!devolverId || !devolverForm.receptorNome || !devolverForm.receptorBI) return
              try {
                await devolverPertence(devolverId, devolverForm.receptorNome, devolverForm.receptorBI)
                toast.success('Pertence devolvido com sucesso')
                setDevolverId(null)
                // Recarregar lista
                getAllPertences({ devolvido: false }).then(setPertences)
              } catch (err: any) {
                toast.error(err.response?.data?.message || 'Erro ao devolver pertence')
              }
            }} disabled={!devolverForm.receptorNome || !devolverForm.receptorBI}
              className="flex-1 px-4 py-2.5 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50">
              Confirmar Devolução
            </button>
          </div>
        </div>
      </Modal>
    </>
  )}
</>
  )
}

