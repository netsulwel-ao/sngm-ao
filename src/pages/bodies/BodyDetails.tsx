import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getCadaverById, getAuditLogsByEntity, type AuditLogEntry } from '../../services/body.service'
import { getFamiliaresByCadaver, createFamiliar, deleteFamiliar } from '../../services/family.service'
import { getPertencesByCadaver, createPertence, devolverPertence } from '../../services/belonging.service'
// import { getCamaras } from '../../services/chamber.service'
import type { Cadaver, Familiar, Pertence } from '../../types'
import { Card } from '../../components/common/Card'
import { StatusBadge } from '../../components/common/StatusBadge'
import { Modal } from '../../components/common/Modal'
import { EmptyState } from '../../components/common/EmptyState'
import { ConnectionError } from '../../components/common/ConnectionError'
import { Icon } from '../../components/common/Icon'
import { useAuthStore } from '../../store/authStore'
import { formatDateTime } from '../../utils/formatters'
import toast from 'react-hot-toast'

import { isReservedSegment, RESERVED_BODY_IDS } from '../../utils/routePaths'

export function BodyDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const [body, setBody] = useState<Cadaver | null>(null)
  const [families, setFamilies] = useState<Familiar[]>([])
  const [belongings, setBelongings] = useState<Pertence[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'info' | 'documents' | 'history'>('info')
  const [activeSubTab, setActiveSubTab] = useState<'info' | 'families' | 'belongings'>('info')
  const [showFamilyModal, setShowFamilyModal] = useState(false)
  const [showBelongingModal, setShowBelongingModal] = useState(false)
  const [familyForm, setFamilyForm] = useState({ nome: '', numeroBI: '', telefone: '', email: '', grauParentesco: '', declarante: false })
  const [belongingForm, setBelongingForm] = useState({ categoria: '', descricao: '', quantidade: 1, valorEstimado: 0 })
  const [deliverForm, setDeliverForm] = useState({ receptorNome: '', receptorBI: '', assinatura: '' })
  const [deliverId, setDeliverId] = useState<string | null>(null)

  // const [showMoveModal, setShowMoveModal] = useState(false)
  // const [chambers, setChambers] = useState<Camara[]>([])
  // const [selectedChamber, setSelectedChamber] = useState('')
  // const [selectedPosition, setSelectedPosition] = useState('')
  // const [moveLoading, setMoveLoading] = useState(false)

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([])

  const [documents, setDocuments] = useState<any[]>([])

  const fetchData = (signal?: { cancelled: boolean }) => {
    if (!id) return; setLoading(true); setError(null)
    Promise.all([
      getCadaverById(id), getFamiliaresByCadaver(id), getPertencesByCadaver(id),
      getAuditLogsByEntity('Cadaver', id).catch(() => []),
    ])
      .then(([b, f, bel, logs]) => {
        if (signal?.cancelled) return
        setBody(b); setFamilies(f); setBelongings(bel); setAuditLogs(logs)
        const docsFromApi = (b.fotografias || []).map((url: string, i: number) => ({
          id: `api-${i}`,
          name: url.split('/').pop() || `Ficheiro ${i + 1}`,
          type: url.match(/\.(jpe?g|png|gif|webp)/i) ? 'img' : url.match(/\.pdf/i) ? 'pdf' : 'doc',
          size: '-',
          uploadedAt: b.createdAt,
          uploadedBy: '-',
          url,
        }))
        setDocuments(docsFromApi)
      })
      .catch((err) => {
        if (signal?.cancelled) return
        // Retry once after 1s on rate limit (429)
        if (err.response?.status === 429) {
          setTimeout(() => { if (!signal?.cancelled) fetchData(signal) }, 1000)
          return
        }
        setError(err.response?.data?.error || 'Erro de ligação ao servidor')
      })
      .finally(() => { if (!signal?.cancelled) setLoading(false) })
  }

  useEffect(() => {
    if (isReservedSegment(id, RESERVED_BODY_IDS)) {
      navigate(id === 'busca' ? '/bodies?busca=1' : '/bodies', { replace: true })
      return
    }
    // Valida formato do ID (MongoDB ObjectId = 24 chars hex)
    if (id && !/^[0-9a-fA-F]{24}$/.test(id)) {
      navigate('/bodies', { replace: true })
      return
    }
    const signal = { cancelled: false }
    fetchData(signal)
    return () => { signal.cancelled = true }
  }, [id])

  const handleAddFamily = async (e: React.FormEvent) => {
    e.preventDefault(); if (!id) return
    try {
      await createFamiliar({ ...familyForm, cadaverId: id })
      setFamilies(await getFamiliaresByCadaver(id))
      setShowFamilyModal(false)
      setFamilyForm({ nome: '', numeroBI: '', telefone: '', email: '', grauParentesco: '', declarante: false })
      toast.success('Familiar adicionado')
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erro ao adicionar familiar') }
  }

  const handleRemoveFamily = async (fid: string) => {
    try { await deleteFamiliar(fid); setFamilies(families.filter((f) => f.id !== fid)); toast.success('Familiar removido') }
    catch { toast.error('Erro ao remover familiar') }
  }

  const handleAddBelonging = async (e: React.FormEvent) => {
    e.preventDefault(); if (!id) return
    try {
      await createPertence(id, [belongingForm])
      setBelongings(await getPertencesByCadaver(id))
      setShowBelongingModal(false)
      setBelongingForm({ categoria: '', descricao: '', quantidade: 1, valorEstimado: 0 })
      toast.success('Pertence adicionado')
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erro ao adicionar pertence') }
  }

  const handleDeliver = async () => {
    if (!id || !deliverId || !deliverForm.receptorNome || !deliverForm.receptorBI) return
    try {
      await devolverPertence(deliverId, deliverForm.receptorNome, deliverForm.receptorBI, deliverForm.assinatura || '')
      setBelongings(await getPertencesByCadaver(id))
      setDeliverId(null)
      setDeliverForm({ receptorNome: '', receptorBI: '', assinatura: '' })
      toast.success('Pertence entregue')
    } catch { toast.error('Erro ao registar entrega') }
  }

  // const handleUnblock = async (blockId: string) => {
  //   try { await unblockBlock(blockId); setBlocks(blocks.map((b) => b.id === blockId ? { ...b, unblocked: true } : b)); toast.success('Bloqueio removido') }
  //   catch { toast.error('Erro ao remover bloqueio') }
  // }

  // const handleMove = async () => {
  //   if (!id || !selectedChamber || !selectedPosition) return
  //   setMoveLoading(true)
  //   try {
  //     await updateChamberPosition(selectedChamber, selectedPosition, id)
  //     toast.success('Corpo movido com sucesso')
  //     setShowMoveModal(false)
  //     setSelectedChamber('')
  //     setSelectedPosition('')
  //     fetchData()
  //   } catch (err: any) { toast.error(err.response?.data?.error || 'Erro ao mover corpo') }
  //   finally { setMoveLoading(false) }
  // }

  // const openMoveModal = async () => {
  //   setShowMoveModal(true)
  //   setSelectedChamber('')
  //   setSelectedPosition('')
  //   try {
  //     const ch = await getCamaras({ limit: 100 })
  //     setChambers(Array.isArray(ch) ? ch : [])
  //   } catch { setChambers([]) }
  // }

  const handleDeleteDocument = (docId: string) => {
    setDocuments(documents.filter((d) => d.id !== docId))
    toast.success('Documento removido')
  }

  const canManage = user?.perfil === 'Administrador Local' || user?.perfil === 'Administrador Nacional' || user?.perfil === 'Recepcionista'
  // const canMove = user?.perfil === 'Administrador Local' || user?.perfil === 'Técnico de Morgue'

  // const selectedChamberData = chambers.find((c) => c.id === selectedChamber)
  // const availablePositions = selectedChamberData?.gavetas?.filter((p) => p.status === 'livre' || (p.cadaveres.length > 0 && p.cadaveres.some((c) => c.id === id))) || []

  if (error) return <ConnectionError message={error} onRetry={fetchData} />
  if (loading) return <div className="animate-pulse space-y-4"><div className="h-8 bg-surface-container-high rounded w-64" /><div className="h-64 bg-surface-container-high rounded-xl" /></div>
  if (!body) return <EmptyState icon="inventory_2" title="Corpo não encontrado" />

  const mainTabs = [
    { key: 'info' as const, label: 'Informações' },
    { key: 'documents' as const, label: 'Documentos' },
    { key: 'history' as const, label: `Histórico (${auditLogs.length})` },
  ]

  const subTabs = [
    { key: 'info' as const, label: 'Dados Gerais' },
    { key: 'families' as const, label: `Familiares (${families.length})` },
    { key: 'belongings' as const, label: `Pertences (${belongings.length})` },
    // { key: 'movements' as const, label: `Movimentos (${movements.length})` },
  ]

  return (
    <>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Link to="/bodies" className="text-on-surface-variant hover:text-on-surface">
            <Icon name="arrow_back" className="text-3xl" />
          </Link>
          <div>
            <h1 className="text-on-surface text-4xl font-black leading-tight tracking-[-0.033em]">{body.idUnicoNacional}</h1>
          <p className="text-on-surface-variant text-sm mt-1">
            {body.estadoIdentificacao === 'identificado' ? 'Corpo Identificado' : 'Corpo Não Identificado'}
          </p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <StatusBadge status={body.statusProcesso} />
          {body.bloqueioJudicial && (
            <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded flex items-center gap-1">
              <Icon name="lock" className="text-sm" />
              Bloqueio Judicial
            </span>
          )}
        </div>
      </div>

      <div className="border-b border-outline-variant mb-6">
        <div className="flex gap-6 overflow-x-auto">
          {mainTabs.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`pb-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${tab === t.key ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-on-surface dark:hover:text-on-surface-variant/30'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'info' && (
        <>
          <div className="border-b border-outline-variant mb-6">
            <div className="flex gap-6">
              {subTabs.map((t) => (
                <button key={t.key} onClick={() => setActiveSubTab(t.key)}
                  className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeSubTab === t.key ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-on-surface dark:hover:text-on-surface-variant/30'}`}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {activeSubTab === 'info' && (
            <Card>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Código</label><p className="text-base text-on-surface font-mono">{body.idUnicoNacional}</p></div>
                <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Estado</label><StatusBadge status={body.statusProcesso} /></div>
                <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Nome</label><p className="text-base text-on-surface">{body.nome || <span className="text-on-surface-variant">Não identificado</span>}</p></div>
                <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Sexo</label><p className="text-base text-on-surface">{body.sexo || '-'}</p></div>
                <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Idade</label><p className="text-base text-on-surface">{body.idade ? `${body.idade} anos` : '-'}</p></div>
                <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Documento (BI)</label><p className="text-base text-on-surface">{body.numeroBI || '-'}</p></div>
                <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Naturalidade</label><p className="text-base text-on-surface">{body.naturalidade || '-'}</p></div>
                <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Morada</label><p className="text-base text-on-surface">{body.morada || '-'}</p></div>
                <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Origem</label><p className="text-base text-on-surface">{body.proveniencia || '-'}</p></div>
                <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Data de Entrada</label><p className="text-base text-on-surface">{formatDateTime(body.dataHoraEntrada)}</p></div>
                <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Responsável Entrega</label><p className="text-base text-on-surface">{body.responsavelEntrega || '-'}</p></div>
                <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Veículo Transportador</label><p className="text-base text-on-surface">{body.veiculoTransportador || '-'}</p></div>
                <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Local Específico</label><p className="text-base text-on-surface">{body.localEspecifico || '-'}</p></div>
                <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Posição Atual</label><p className="text-base text-on-surface">{body.gaveta ? `${body.gaveta.camara?.numero}/${body.gaveta.numero}` : '-'}</p></div>
                <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Tempo na Morgue</label><p className="text-base text-on-surface">{Math.floor((Date.now() - new Date(body.dataHoraEntrada).getTime()) / 86400000)} dias</p></div>
                <div className="md:col-span-2"><label className="block text-sm font-medium text-on-surface-variant mb-1">Observações</label><p className="text-base text-on-surface">{body.observacoes || '-'}</p></div>
              </div>
            </Card>
          )}

          {activeSubTab === 'info' && body.gaveta && (
            <Card className="border-primary/50 dark:border-primary/50 border-2">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold text-on-surface">Posição Atual</h2>
                  {/* {canMove && (
                    <button onClick={openMoveModal} className="text-sm text-primary hover:underline flex items-center gap-1">
                      <Icon name="open_with" className="text-base" />Mover Corpo
                    </button>
                  )} */}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Câmara</label><p className="text-base font-semibold">{body.gaveta.camara?.numero || '-'}</p></div>
                  <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Posição (Gaveta)</label><p className="text-base font-semibold">{body.gaveta.numero || '-'}</p></div>
                  <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Temperatura</label><p className="text-base">{body.gaveta.camara?.temperaturaAtual || body.gaveta.camara?.temperaturaIdeal}°C</p></div>
                  <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Tempo na Posição</label><p className="text-base">{Math.floor((Date.now() - new Date(body.dataHoraEntrada).getTime()) / 86400000)} dias</p></div>
                  <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Desde</label><p className="text-base">{formatDateTime(body.dataHoraEntrada)}</p></div>
                </div>
              </div>
            </Card>
          )}

          {/* {activeSubTab === 'info' && (
            <Card>
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold text-on-surface">Status e Bloqueios</h2>
                  <div className="flex gap-2">
                    {(user?.perfil === 'Administrador Nacional' || user?.role === 'admin' || user?.role === 'policia') && (
                      <Link to={`/blocks/create?bodyId=${id}`} className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white rounded-lg text-sm hover:bg-primary/90">
                        <Icon name="add" className="text-lg" />Adicionar Bloqueio
                      </Link>
                    )}
                  </div>
                </div>
                <div className="mb-4">
                  <span className="block text-sm font-medium text-on-surface-variant mb-2">Status Atual</span>
                  <StatusBadge status={body.status} />
                </div>
                <div>
                  <span className="block text-sm font-medium text-on-surface-variant mb-2">Bloqueios Ativos</span>
                  {blocks.filter((b) => !b.unblocked).length === 0 ? (
                    <p className="text-sm text-on-surface-variant">Nenhum bloqueio ativo</p>
                  ) : (
                    <div className="space-y-2">
                      {blocks.filter((b) => !b.unblocked).map((b) => (
                        <div key={b.id} className="flex items-start gap-3 p-3 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
                          <Icon name="block" className="text-red-500 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-on-surface">{b.reason}</p>
                            <p className="text-xs text-on-surface-variant">{b.authority && `${b.authority} · `}{formatDateTime(b.blockedAt || b.createdAt)}</p>
                            {b.blockedBy && <p className="text-xs text-on-surface-variant">Bloqueado por: {b.blockedBy}</p>}
                          </div>
                          {(user?.perfil === 'Administrador Nacional' || user?.role === 'admin' || user?.role === 'policia') && (
                            <button onClick={() => handleUnblock(b.id)} className="text-xs text-primary hover:underline shrink-0">Remover</button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          )} */}

          {activeSubTab === 'families' && (
            <Card><div className="p-6"><div className="flex justify-between items-center mb-4"><h2 className="text-lg font-bold text-on-surface">Familiares</h2>{canManage && <button onClick={() => setShowFamilyModal(true)} className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white rounded-lg text-sm hover:bg-primary/90"><Icon name="add" className="text-lg" />Adicionar</button>}</div>{families.length === 0 ? <EmptyState icon="family_history" title="Nenhum familiar registado" /> : <div className="space-y-3">{families.map((f) => <div key={f.id} className="flex items-center justify-between p-4 rounded-lg border border-outline-variant"><div><p className="font-medium text-on-surface">{f.nome}{f.declarante && <span className="text-xs text-primary ml-2">Declarante</span>}</p><p className="text-sm text-on-surface-variant">{f.grauParentesco}{f.telefone && ` · ${f.telefone}`}</p></div>{canManage && <button onClick={() => handleRemoveFamily(f.id)} className="text-red-500 hover:text-red-700 text-sm">Remover</button>}</div>)}</div>}</div></Card>
          )}

          {activeSubTab === 'belongings' && (
            <Card><div className="p-6"><div className="flex justify-between items-center mb-4"><h2 className="text-lg font-bold text-on-surface">Pertences Pessoais</h2>{canManage && <button onClick={() => setShowBelongingModal(true)} className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white rounded-lg text-sm hover:bg-primary/90"><Icon name="add" className="text-lg" />Adicionar</button>}</div>{belongings.length === 0 ? <EmptyState icon="luggage" title="Nenhum pertence registado" /> : <div className="space-y-3">{belongings.map((b) => <div key={b.id} className="flex items-center justify-between p-4 rounded-lg border border-outline-variant"><div><p className="font-medium text-on-surface">{b.descricao} <span className="text-sm text-on-surface-variant">x{b.quantidade}</span></p><p className="text-sm text-on-surface-variant">{b.valorEstimado && `Valor estimado: ${b.valorEstimado} AKZ · `}{b.devolvido ? `Entregue a ${b.receptorNome} em ${formatDateTime(b.dataHoraDevolucao)}` : 'Não entregue'}</p></div>{!b.devolvido && canManage && <button onClick={() => setDeliverId(b.id)} className="text-primary hover:text-primary/80 text-sm">Entregar</button>}</div>)}</div>}</div></Card>
          )}

          {/* {activeSubTab === 'movements' && (
            <Card><div className="p-6"><h2 className="text-lg font-bold text-on-surface mb-4">Movimentos</h2>{movements.length === 0 ? <EmptyState icon="timeline" title="Nenhum movimento registado" /> : <div className="space-y-3">{movements.map((m) => <div key={m.id} className="flex items-center gap-4 p-4 rounded-lg border border-outline-variant"><Icon name="swap_horiz" className="text-primary" /><div className="flex-1"><p className="font-medium text-on-surface">{m.type}</p><p className="text-sm text-on-surface-variant">{m.fromPosition?.chamberCode ? `De: ${m.fromPosition.chamberCode}${m.fromPosition.positionCode ? `/${m.fromPosition.positionCode}` : ''}` : m.fromPosition?.chamberId ? `De: ${m.fromPosition.chamberId}` : ''}{m.toPosition?.chamberCode ? ` Para: ${m.toPosition.chamberCode}${m.toPosition.positionCode ? `/${m.toPosition.positionCode}` : ''}` : m.toPosition?.chamberId ? ` Para: ${m.toPosition.chamberId}` : ''}</p></div><span className="text-xs text-on-surface-variant">{formatDateTime(m.performedAt || m.createdAt)}</span></div>)}</div>}</div></Card>
          )} */}
        </>
      )}

      {/* {tab === 'autopsies' && (
        <Card><div className="p-6"><h2 className="text-lg font-bold text-on-surface mb-4">Autópsias</h2>{autopsies.length === 0 ? <EmptyState icon="science" title="Nenhuma autópsia registada" /> : <div className="space-y-3">{autopsies.map((a) => <Link key={a.id} to={`/autopsies/${a.id}`} className="block p-4 rounded-lg border border-outline-variant hover:bg-surface-container-low"><div className="flex items-center justify-between mb-2"><span className="font-medium text-on-surface">{a.id.slice(0, 8)}...</span><StatusBadge status={a.status} /></div><p className="text-sm text-on-surface-variant">Agendada: {a.scheduledDate ? formatDateTime(a.scheduledDate) : '-'}{a.doctorId && ` · Médico: ${a.doctorId}`}</p>{a.report?.causeOfDeath && <p className="text-sm text-on-surface mt-1">Causa: {a.report.causeOfDeath}</p>}</Link>)}</div>}</div></Card>
      )}

      {tab === 'release' && (
        <div className="space-y-6">
          <Card><div className="p-6"><h2 className="text-lg font-bold text-on-surface mb-4">Liberações</h2>{releases.length === 0 ? <EmptyState icon="check_circle" title="Nenhuma liberação registada" /> : <div className="space-y-3">{releases.map((r) => <Link key={r.id} to={`/releases/${r.id}`} className="block p-4 rounded-lg border border-outline-variant hover:bg-surface-container-low"><div className="flex items-center justify-between mb-2"><span className="font-medium text-on-surface">Liberação {r.id.slice(0, 8)}...</span><StatusBadge status={r.status} /></div><p className="text-sm text-on-surface-variant">{r.requestedBy?.name && `Solicitante: ${r.requestedBy.name}${r.requestedBy.relationship ? ` (${r.requestedBy.relationship})` : ''}`}{r.authorizedAt && ` · Autorizada: ${formatDateTime(r.authorizedAt)}`}</p>{r.releasedAt && <p className="text-sm text-on-surface-variant">Saída: {formatDateTime(r.releasedAt)}</p>}</Link>)}</div>}</div></Card>

          <Card><div className="p-6"><h2 className="text-lg font-bold text-on-surface mb-4">Bloqueios</h2>{blocks.length === 0 ? <EmptyState icon="lock" title="Nenhum bloqueio registado" /> : <div className="space-y-3">{blocks.map((b) => <div key={b.id} className="p-4 rounded-lg border border-outline-variant"><div className="flex items-center justify-between mb-2"><span className="font-medium text-on-surface">{b.reason}</span>{b.unblocked ? <StatusBadge status="concluida" /> : <StatusBadge status="pendente" />}</div><p className="text-sm text-on-surface-variant">{b.authority && `Autoridade: ${b.authority}`}{b.document && ` · Doc: ${b.document}`}{b.blockedAt && ` · ${formatDateTime(b.blockedAt)}`}</p>{!b.unblocked && canManage && <button onClick={() => handleUnblock(b.id)} className="mt-2 text-sm text-primary hover:underline">Remover bloqueio</button>}</div>)}</div>}</div></Card>
        </div>
      )} */}

      {tab === 'documents' && (
        <Card>
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-on-surface">Documentos</h2>
              <label className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg cursor-pointer hover:bg-primary/90 text-sm">
                <Icon name="upload" className="text-lg" />Adicionar Documento
                <input type="file" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setDocuments([...documents, { id: String(Date.now()), name: f.name, type: f.name.split('.').pop(), size: `${(f.size / 1024 / 1024).toFixed(1)} MB`, uploadedAt: new Date().toISOString(), uploadedBy: user?.nome || 'user' }]); toast.success('Documento adicionado') } }} />
              </label>
            </div>

            <div className="border-2 border-dashed border-outline-variant rounded-lg p-8 text-center mb-6 hover:border-primary/50 transition-colors cursor-pointer"
              onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) { setDocuments([...documents, { id: String(Date.now()), name: f.name, type: f.name.split('.').pop(), size: `${(f.size / 1024 / 1024).toFixed(1)} MB`, uploadedAt: new Date().toISOString(), uploadedBy: user?.nome || 'user' }]); toast.success('Documento adicionado') } }}>
              <Icon name="cloud_upload" className="text-4xl text-on-surface-variant mb-2" />
              <p className="text-sm text-on-surface-variant">Arraste ficheiros para aqui ou clique para anexar</p>
            </div>

            {documents.length === 0 ? (
              <EmptyState icon="description" title="Nenhum documento anexado" />
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {documents.map((doc) => {
                  const typeIcon = doc.type === 'pdf' ? 'picture_as_pdf' : doc.type === 'img' || doc.type === 'jpg' || doc.type === 'png' ? 'image' : 'description'
                  const color = doc.type === 'pdf' ? 'text-red-500' : doc.type === 'img' || doc.type === 'jpg' || doc.type === 'png' ? 'text-blue-500' : 'text-on-surface-variant'
                  return (
                    <div key={doc.id} className="p-4 rounded-lg border border-outline-variant hover:shadow-md transition-shadow">
                      <div className="flex flex-col items-center text-center">
                        <Icon name={typeIcon} className={`text-4xl ${color} mb-2`} />
                        <p className="text-sm font-medium text-on-surface truncate w-full">{doc.name}</p>
                        <p className="text-xs text-on-surface-variant mt-1">{doc.size}</p>
                        <p className="text-xs text-on-surface-variant">{doc.uploadedBy} · {formatDateTime(doc.uploadedAt)}</p>
                        <div className="flex gap-3 mt-3">
                          {doc.url && (
                            <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline">Visualizar</a>
                          )}
                          {!doc.url && (
                            <button onClick={() => toast.success(`A abrir ${doc.name}`)} className="text-xs text-primary hover:underline">Visualizar</button>
                          )}
                          {doc.url && (
                            <a href={doc.url} download className="text-xs text-primary hover:underline">Descarregar</a>
                          )}
                          {!doc.url && (
                            <button onClick={() => toast.success(`A descarregar ${doc.name}`)} className="text-xs text-primary hover:underline">Descarregar</button>
                          )}
                          {(user?.perfil === 'Administrador Local' || user?.perfil === 'Administrador Nacional') && (
                            <button onClick={() => handleDeleteDocument(doc.id)} className="text-xs text-error hover:underline">Excluir</button>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </Card>
      )}

      {tab === 'history' && (
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-bold text-on-surface mb-6">Histórico de Auditoria</h2>
            {auditLogs.length === 0 ? (
              <EmptyState icon="history" title="Nenhum evento registado" description="O histórico será preenchido à medida que ações forem realizadas neste corpo." />
            ) : (
              <div className="relative space-y-0">
                {auditLogs
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map((event, idx, arr) => {
                  const isLast = idx === arr.length - 1
                  const iconMap: Record<string, string> = {
                    CREATE: 'add_circle', UPDATE: 'edit', DELETE: 'delete',
                    BLOQUEAR: 'lock', DESBLOQUEAR: 'lock_open',
                    ALOCAR: 'ac_unit', MOVER: 'open_with',
                    EMITIR_GUIA_SAIDA: 'exit_to_app',
                    INICIAR_AUTOPSIA: 'science', CONCLUIR_AUTOPSIA: 'task_alt',
                  }
                  const colorMap: Record<string, string> = {
                    CREATE: 'text-green-500 bg-green-100 dark:bg-green-900/30',
                    UPDATE: 'text-blue-500 bg-blue-100 dark:bg-blue-900/30',
                    DELETE: 'text-red-500 bg-red-100 dark:bg-red-900/30',
                    BLOQUEAR: 'text-red-500 bg-red-100 dark:bg-red-900/30',
                    DESBLOQUEAR: 'text-green-500 bg-green-100 dark:bg-green-900/30',
                    ALOCAR: 'text-cyan-500 bg-cyan-100 dark:bg-cyan-900/30',
                    EMITIR_GUIA_SAIDA: 'text-amber-500 bg-amber-100 dark:bg-amber-900/30',
                    INICIAR_AUTOPSIA: 'text-purple-500 bg-purple-100 dark:bg-purple-900/30',
                    CONCLUIR_AUTOPSIA: 'text-purple-500 bg-purple-100 dark:bg-purple-900/30',
                  }
                  const icon = iconMap[event.acao] || 'history'
                  const color = colorMap[event.acao] || 'text-on-surface-variant bg-surface-container-high'
                  const labelMap: Record<string, string> = {
                    CREATE: 'Registo criado', UPDATE: 'Dados actualizados',
                    DELETE: 'Registo removido', BLOQUEAR: 'Bloqueio aplicado',
                    DESBLOQUEAR: 'Bloqueio removido', ALOCAR: 'Alocado a câmara',
                    MOVER: 'Corpo movido', EMITIR_GUIA_SAIDA: 'Guia de saída emitida',
                    INICIAR_AUTOPSIA: 'Autópsia iniciada', CONCLUIR_AUTOPSIA: 'Autópsia concluída',
                  }
                  const label = labelMap[event.acao] || event.acao
                  return (
                    <div key={event.id} className="relative flex gap-4 pb-6">
                      {!isLast && <div className="absolute left-5 top-10 bottom-0 w-0.5 bg-outline-variant/30" />}
                      <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${color}`}>
                        <Icon name={icon} className="text-xl" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-on-surface">{label}</p>
                        <p className="text-xs text-on-surface-variant mt-0.5">{formatDateTime(event.createdAt)}</p>
                        {event.usuario && (
                          <p className="text-xs text-on-surface-variant mt-1">Por: {event.usuario.nome}</p>
                        )}
                      </div>
                    </div>
                  )
                })}
                <div className="relative flex gap-4 pb-0">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-green-100 dark:bg-green-900/30">
                    <Icon name="login" className="text-xl text-green-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-on-surface">Entrada na Morgue</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">{formatDateTime(body.dataHoraEntrada || body.createdAt)}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Modals remain unchanged */}

      <Modal open={showFamilyModal} onClose={() => setShowFamilyModal(false)} title="Adicionar Familiar">
        <form onSubmit={handleAddFamily} className="space-y-4">
          <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Nome</label><input required value={familyForm.nome} onChange={(e) => setFamilyForm({ ...familyForm, nome: e.target.value })} className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Número BI</label><input required value={familyForm.numeroBI} onChange={(e) => setFamilyForm({ ...familyForm, numeroBI: e.target.value })} className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2" /></div>
            <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Telefone</label><input required value={familyForm.telefone} onChange={(e) => setFamilyForm({ ...familyForm, telefone: e.target.value })} className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2" /></div>
          </div>
          <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Email</label><input type="email" value={familyForm.email} onChange={(e) => setFamilyForm({ ...familyForm, email: e.target.value })} className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2" /></div>
          <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Grau de Parentesco</label><input required value={familyForm.grauParentesco} onChange={(e) => setFamilyForm({ ...familyForm, grauParentesco: e.target.value })} className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2" placeholder="Pai, Mãe, Irmão..." /></div>
          <label className="flex items-center gap-2"><input type="checkbox" checked={familyForm.declarante} onChange={(e) => setFamilyForm({ ...familyForm, declarante: e.target.checked })} className="rounded border-outline-variant" /><span className="text-sm text-on-surface-variant">Declarante</span></label>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowFamilyModal(false)} className="px-4 py-2 text-sm border border-outline-variant rounded-lg hover:bg-surface-container-low">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90">Adicionar</button>
          </div>
        </form>
      </Modal>

      <Modal open={showBelongingModal} onClose={() => setShowBelongingModal(false)} title="Adicionar Pertence">
        <form onSubmit={handleAddBelonging} className="space-y-4">
          <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Categoria</label><input required value={belongingForm.categoria} onChange={(e) => setBelongingForm({ ...belongingForm, categoria: e.target.value })} className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2" placeholder="Roupas, Documentos, etc..." /></div>
          <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Descrição</label><input required value={belongingForm.descricao} onChange={(e) => setBelongingForm({ ...belongingForm, descricao: e.target.value })} className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Quantidade</label><input type="number" min={1} value={belongingForm.quantidade} onChange={(e) => setBelongingForm({ ...belongingForm, quantidade: Number(e.target.value) })} className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2" /></div>
            <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Valor Estimado</label><input type="number" min={0} value={belongingForm.valorEstimado} onChange={(e) => setBelongingForm({ ...belongingForm, valorEstimado: Number(e.target.value) })} className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2" /></div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowBelongingModal(false)} className="px-4 py-2 text-sm border border-outline-variant rounded-lg hover:bg-surface-container-low">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90">Adicionar</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deliverId} onClose={() => setDeliverId(null)} title="Registar Entrega">
        <div className="space-y-4">
          <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Nome do Receptor</label><input required value={deliverForm.receptorNome} onChange={(e) => setDeliverForm({ ...deliverForm, receptorNome: e.target.value })} className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2" placeholder="Nome completo" /></div>
          <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Número BI do Receptor</label><input required value={deliverForm.receptorBI} onChange={(e) => setDeliverForm({ ...deliverForm, receptorBI: e.target.value })} className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2" /></div>
          <div><label className="block text-sm font-medium text-on-surface-variant mb-1">Assinatura (opcional)</label><input value={deliverForm.assinatura} onChange={(e) => setDeliverForm({ ...deliverForm, assinatura: e.target.value })} className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2" placeholder="URL ou referência da assinatura" /></div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setDeliverId(null)} className="px-4 py-2 text-sm border border-outline-variant rounded-lg hover:bg-surface-container-low">Cancelar</button>
            <button onClick={handleDeliver} disabled={!deliverForm.receptorNome || !deliverForm.receptorBI} className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50">Confirmar Entrega</button>
          </div>
        </div>
      </Modal>

      {/* <Modal open={showMoveModal} onClose={() => setShowMoveModal(false)} title="Mover Corpo">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-1">Câmara de Destino</label>
            <select value={selectedChamber} onChange={(e) => { setSelectedChamber(e.target.value); setSelectedPosition('') }}
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2">
              <option value="">Selecione uma câmara</option>
              {chambers.map((c) => {
                const availableCount = c.gavetas?.filter((p) => p.status === 'livre' || (p.cadaveres.length > 0 && p.cadaveres.some((cadaver) => cadaver.id === id))).length || 0
                return <option key={c.id} value={c.id}>{c.numero} ({availableCount} posições disponíveis)</option>
              })}
            </select>
          </div>
          {selectedChamber && (
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-1">Posição</label>
              <div className="grid grid-cols-5 gap-2">
                {availablePositions.map((p) => (
                  <button key={p.numero} onClick={() => setSelectedPosition(p.numero)}
                    className={`p-3 rounded-lg border text-center text-sm font-medium transition-colors ${
                      selectedPosition === p.numero
                        ? 'border-primary bg-primary/10 text-primary'
                        : p.status === 'livre'
                          ? 'border-outline-variant text-on-surface hover:border-primary'
                          : 'border-green-300 bg-green-50 text-green-700'
                    }`}>
                    {p.numero}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowMoveModal(false)} className="px-4 py-2 text-sm border border-outline-variant rounded-lg hover:bg-surface-container-low">Cancelar</button>
            <button onClick={() => {}} disabled={!selectedChamber || !selectedPosition || moveLoading}
              className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50">
              {moveLoading ? 'A mover...' : 'Mover Corpo'}
            </button>
          </div>
        </div>
      </Modal> */}
    </>
  )
}

