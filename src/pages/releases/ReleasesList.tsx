import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getGuiasSaida, criarGuiaSaida, verificarLiberacao } from '../../services/release.service'
import type { VerificacaoLiberacao } from '../../services/release.service'
import { getCadaveres } from '../../services/body.service'
import { getFamiliaresByCadaver } from '../../services/family.service'
import type { GuiaSaida, Cadaver, Familiar } from '../../types'
import { Card } from '../../components/common/Card'
import { Table, type Column } from '../../components/common/Table'
import { Pagination } from '../../components/common/Pagination'
import { Modal } from '../../components/common/Modal'
import { EmptyState } from '../../components/common/EmptyState'
import { StatusBadge } from '../../components/common/StatusBadge'
import { ConnectionError } from '../../components/common/ConnectionError'
import { useAuthStore } from '../../store/authStore'
import { formatDate } from '../../utils/formatters'
import toast from 'react-hot-toast'
import { Icon } from '../../components/common/Icon'

const RELEASE_TABS = [
  { id: 'guias', label: 'Guias Emitidas', icon: 'list_alt' },
  { id: 'emitir', label: 'Emitir Guia', icon: 'file_download' },
] as const

export function ReleasesList() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const user = useAuthStore((s) => s.user)
  const canCreate = user?.perfil === 'Administrador Local' || user?.perfil === 'Administrador Nacional' || user?.perfil === 'Recepcionista'
  const activeTab = searchParams.get('view') || 'guias'

  const [data, setData] = useState<GuiaSaida[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  // Create form state
  const [showCreate, setShowCreate] = useState(false)
  const [step, setStep] = useState<'select' | 'verify' | 'form'>('select')
  const [cadaveres, setCadaveres] = useState<Cadaver[]>([])
  const [selectedCadaverId, setSelectedCadaverId] = useState('')
  const [verificacao, setVerificacao] = useState<VerificacaoLiberacao | null>(null)
  const [familiares, setFamiliares] = useState<Familiar[]>([])
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({
    receptorNome: '',
    receptorBI: '',
    receptorTelefone: '',
    parentesco: '',
    familiarId: '',
    tipoDestino: 'sepultamento' as 'sepultamento' | 'cremacao' | 'translado',
    localDestino: '',
    funerariaResponsavel: '',
    veiculoPlaca: '',
  })

  const fetchData = (signal?: { cancelled: boolean }) => {
    setLoading(true); setError(null)
    getGuiasSaida({ page, limit: 20 })
      .then((r) => {
        if (signal?.cancelled) return
        setData(r.data); setTotal(r.total)
      })
      .catch((err) => {
        if (signal?.cancelled) return
        if (err.response?.status === 429) {
          setTimeout(() => { if (!signal?.cancelled) fetchData(signal) }, 1000); return
        }
        setError(err.response?.data?.error || err.response?.data?.message || 'Erro de ligação ao servidor')
      })
      .finally(() => { if (!signal?.cancelled) setLoading(false) })
  }

  useEffect(() => {
    const acao = searchParams.get('acao')
    if (acao === 'emitir') openCreate()
  }, [searchParams])

  useEffect(() => {
    const signal = { cancelled: false }
    fetchData(signal)
    return () => { signal.cancelled = true }
  }, [page])

  const openCreate = async () => {
    setShowCreate(true); setStep('select'); setSelectedCadaverId(''); setVerificacao(null)
    try {
      const res = await getCadaveres({ limit: 200 })
      setCadaveres(res.data.filter((c) => c.statusProcesso !== 'liberado' && c.statusProcesso !== 'saiu'))
    } catch { /* ignore */ }
  }

  const handleSelectCadaver = async () => {
    if (!selectedCadaverId) return
    setStep('verify')
    try {
      const [ver, fams] = await Promise.all([
        verificarLiberacao(selectedCadaverId),
        getFamiliaresByCadaver(selectedCadaverId).catch(() => []),
      ])
      setVerificacao(ver)
      setFamiliares(fams)
      if (fams.length > 0) setForm((f) => ({ ...f, familiarId: fams[0].id || '' }))
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erro ao verificar critérios')
      setStep('select')
    }
  }

  const handleProceedToForm = () => {
    if (!verificacao?.liberado) {
      toast.error('Critérios de liberação não satisfeitos')
      return
    }
    setStep('form')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedCadaverId || !form.receptorNome) return
    setSubmitting(true)
    try {
      await criarGuiaSaida({
        cadaverId: selectedCadaverId,
        familiarId: form.familiarId || undefined,
        receptorNome: form.receptorNome,
        receptorBI: form.receptorBI || undefined,
        receptorTelefone: form.receptorTelefone || undefined,
        parentesco: form.parentesco || undefined,
        tipoDestino: form.tipoDestino,
        localDestino: form.localDestino || undefined,
        funerariaResponsavel: form.funerariaResponsavel || undefined,
        veiculoPlaca: form.veiculoPlaca || undefined,
      })
      toast.success('Guia de saída emitida com sucesso')
      setShowCreate(false); setStep('select'); setSelectedCadaverId('')
      setForm({ receptorNome: '', receptorBI: '', receptorTelefone: '', parentesco: '', familiarId: '', tipoDestino: 'sepultamento', localDestino: '', funerariaResponsavel: '', veiculoPlaca: '' })
      fetchData()
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Erro ao emitir guia')
    } finally { setSubmitting(false) }
  }

  const columns: Column<GuiaSaida>[] = [
    { key: 'id', header: 'ID', render: (g) => <span className="font-mono text-xs text-on-surface-variant">{g.id?.slice(-8) || '-'}</span> },
    { key: 'cadaver', header: 'Cadáver', render: (g) => {
      const c = (g as any).cadaver
      return (
        <div>
          <p className="font-medium text-sm">{c?.nome || 'Não identificado'}</p>
          <p className="text-xs text-on-surface-variant font-mono">{c?.idUnicoNacional || g.cadaverId?.slice(-8)}</p>
        </div>
      )
    }},
    { key: 'receptorNome', header: 'Receptor', render: (g) => g.receptorNome || '-' },
    { key: 'tipoDestino', header: 'Destino', render: (g) => (
      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
        g.tipoDestino === 'sepultamento' ? 'bg-status-maintenance/20 text-status-maintenance'
        : g.tipoDestino === 'cremacao' ? 'bg-error/20 text-error'
        : 'bg-primary/20 text-primary'
      }`}>{g.tipoDestino}</span>
    )},
    { key: 'dataHoraEmissao', header: 'Emissão', render: (g) => g.dataHoraEmissao ? formatDate(g.dataHoraEmissao) : '-' },
    { key: 'actions', header: '', render: (g) => (
      <button onClick={() => navigate(`/releases/${g.id}`)} className="p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-colors" title="Ver Detalhes">
        <Icon name="visibility" className="text-[20px]" />
      </button>
    ), className: 'text-right w-12' },
  ]

  if (error) return <ConnectionError message={error} onRetry={() => fetchData()} />

  const criteriosLabels: Record<string, string> = {
    autopsiaRealizada: 'Autópsia concluída',
    semBloqueioJudicial: 'Sem bloqueio judicial',
    familiarRegistado: 'Familiar registado',
    pertencesDevolvidos: 'Pertences devolvidos',
  }

  const renderTabs = () => (
    <div className="flex gap-1 p-1 bg-surface-container-high rounded-xl mb-6">
      {RELEASE_TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => {
            if (tab.id === 'emitir') { openCreate(); return }
            navigate(`/releases?view=${tab.id}`)
          }}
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

  return (
    <>
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-on-surface text-4xl font-black leading-tight tracking-[-0.033em]">Liberações</h1>
          <p className="text-on-surface-variant text-sm mt-1">{total} guia(s) de saída</p>
        </div>
      </div>

      {renderTabs()}

      {activeTab === 'emitir' && (
        <p className="text-sm text-on-surface-variant mb-4">Preencha os dados para emitir uma nova guia de saída.</p>
      )}

      <Card>
        {loading ? (
          <div className="animate-pulse p-6 space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-10 bg-surface-container-high rounded" />)}</div>
        ) : data.length === 0 ? (
          <EmptyState icon="description" title="Nenhuma guia de saída" />
        ) : (
          <Table columns={columns} data={data} keyExtractor={(g) => g.id} />
        )}
      </Card>
      <Pagination page={page} limit={20} total={total} onPageChange={setPage} />

      {/* ====== MODAL: Create Guide ====== */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Emitir Guia de Saída" size="lg">

        {/* Step 1: Select cadaver */}
        {step === 'select' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Seleccionar Cadáver</label>
              <select value={selectedCadaverId} onChange={(e) => setSelectedCadaverId(e.target.value)}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm">
                <option value="">Escolha um cadáver...</option>
                {cadaveres.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome || 'Não identificado'} - {c.idUnicoNacional} ({c.proveniencia})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm border border-outline-variant rounded-lg">Cancelar</button>
              <button onClick={handleSelectCadaver} disabled={!selectedCadaverId}
                className="px-4 py-2 text-sm bg-primary text-on-primary rounded-lg hover:bg-primary/90 disabled:opacity-50">
                Verificar Critérios
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Verify criteria */}
        {step === 'verify' && verificacao && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-surface-container-low">
              <p className="font-semibold mb-1">{verificacao.nome || 'Não identificado'}</p>
              <p className="text-xs text-on-surface-variant font-mono">{verificacao.idUnicoNacional}</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Critérios de Liberação</h3>
              {Object.entries(verificacao.criterios).map(([key, ok]) => (
                <div key={key} className="flex items-center gap-2">
                  <Icon name={ok ? 'check_circle' : 'cancel'} className={`text-lg ${ok ? 'text-status-available' : 'text-error'}`} />
                  <span className={`text-sm ${ok ? 'text-on-surface' : 'text-error'}`}>{criteriosLabels[key] || key}</span>
                </div>
              ))}
            </div>

            {verificacao.liberado ? (
              <div className="p-3 bg-surface-container border border-outline-variant rounded-lg">
                <p className="text-sm text-status-available font-medium flex items-center gap-1.5">
                  <Icon name="verified" className="text-lg" />Todos os critérios satisfeitos. Pode emitir a guia.
                </p>
              </div>
            ) : (
              <div className="p-3 bg-surface-container border border-outline-variant rounded-lg">
                <p className="text-sm text-error font-medium">
                  Bloqueado por: {verificacao.bloqueadoPor.map((k) => criteriosLabels[k] || k).join(', ')}
                </p>
              </div>
            )}

            <div className="flex justify-between gap-3 pt-2">
              <button onClick={() => setStep('select')} className="px-4 py-2 text-sm border border-outline-variant rounded-lg">Voltar</button>
              <button onClick={handleProceedToForm} disabled={!verificacao.liberado}
                className="px-4 py-2 text-sm bg-status-available text-on-primary rounded-lg hover:bg-status-available/90 disabled:opacity-50">
                Preencher Dados
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Form */}
        {step === 'form' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">Nome do Receptor *</label>
                <input required value={form.receptorNome} onChange={(e) => setForm({ ...form, receptorNome: e.target.value })}
                  placeholder="Nome completo" className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">BI do Receptor</label>
                <input value={form.receptorBI} onChange={(e) => setForm({ ...form, receptorBI: e.target.value })}
                  placeholder="Nº do BI" className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Telefone</label>
                <input value={form.receptorTelefone} onChange={(e) => setForm({ ...form, receptorTelefone: e.target.value })}
                  placeholder="9XX XXX XXX" className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Parentesco</label>
                <select value={form.parentesco} onChange={(e) => setForm({ ...form, parentesco: e.target.value })}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm">
                  <option value="">Selecione...</option>
                  <option value="Filho(a)">Filho(a)</option>
                  <option value="Pai/Mãe">Pai/Mãe</option>
                  <option value="Cônjuge">Cônjuge</option>
                  <option value="Irmão(ã)">Irmão(ã)</option>
                  <option value="Sobrinho(a)">Sobrinho(a)</option>
                  <option value="Outro">Outro familiar</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Familiar Registado</label>
                <select value={form.familiarId} onChange={(e) => setForm({ ...form, familiarId: e.target.value })}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm">
                  <option value="">Auto-detectar</option>
                  {familiares.map((f) => (
                    <option key={f.id} value={f.id}>{f.nome || 'Familiar'} ({f.grauParentesco || '-'})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Tipo de Destino</label>
                <select value={form.tipoDestino} onChange={(e) => setForm({ ...form, tipoDestino: e.target.value as any })}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm">
                  <option value="sepultamento">Sepultamento</option>
                  <option value="cremacao">Cremação</option>
                  <option value="translado">Translado</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Local de Destino</label>
                <input value={form.localDestino} onChange={(e) => setForm({ ...form, localDestino: e.target.value })}
                  placeholder="Ex: Cemitério do Alto das Cruzes" className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Funerária Responsável</label>
                <input value={form.funerariaResponsavel} onChange={(e) => setForm({ ...form, funerariaResponsavel: e.target.value })}
                  placeholder="Nome da funerária (opcional)" className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Placa do Veículo</label>
                <input value={form.veiculoPlaca} onChange={(e) => setForm({ ...form, veiculoPlaca: e.target.value })}
                  placeholder="LD-XX-XX (opcional)" className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" />
              </div>
            </div>

            <div className="flex justify-between gap-3 pt-2">
              <button type="button" onClick={() => setStep('verify')} className="px-4 py-2 text-sm border border-outline-variant rounded-lg">Voltar</button>
              <button type="submit" disabled={submitting || !form.receptorNome}
                className="px-6 py-2 text-sm bg-status-available text-on-primary rounded-lg hover:bg-status-available/90 disabled:opacity-50 flex items-center gap-1.5">
                {submitting ? <span className="animate-spin">⏳</span> : <Icon name="check_circle" className="text-base" />}
                Emitir Guia
              </button>
            </div>
          </form>
        )}
      </Modal>
    </>
  )
}
