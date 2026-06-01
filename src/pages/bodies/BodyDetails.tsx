import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getBodyById } from '../../services/body.service'
import { getFamilies, createFamily, deleteFamily } from '../../services/family.service'
import { getBelongings, createBelonging, deliverBelonging } from '../../services/belonging.service'
import { getMovements } from '../../services/movement.service'
import { getAutopsies } from '../../services/autopsy.service'
import { getReleases } from '../../services/release.service'
import { getBlocks, unblockBlock } from '../../services/block.service'
import { getChambers, updateChamberPosition } from '../../services/chamber.service'
import type { Body, Family, Belonging, Movement, Autopsy, Release, Block, Chamber } from '../../types'
import { Card } from '../../components/common/Card'
import { StatusBadge } from '../../components/common/StatusBadge'
import { Modal } from '../../components/common/Modal'
import { EmptyState } from '../../components/common/EmptyState'
import { ConnectionError } from '../../components/common/ConnectionError'
import { Icon } from '../../components/common/Icon'
import { useAuthStore } from '../../store/authStore'
import { formatDateTime } from '../../utils/formatters'
import toast from 'react-hot-toast'

export function BodyDetails() {
  const { id } = useParams<{ id: string }>()
  const user = useAuthStore((s) => s.user)
  const [body, setBody] = useState<Body | null>(null)
  const [families, setFamilies] = useState<Family[]>([])
  const [belongings, setBelongings] = useState<Belonging[]>([])
  const [movements, setMovements] = useState<Movement[]>([])
  const [autopsies, setAutopsies] = useState<Autopsy[]>([])
  const [releases, setReleases] = useState<Release[]>([])
  const [blocks, setBlocks] = useState<Block[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'info' | 'autopsies' | 'release' | 'documents' | 'history'>('info')
  const [activeSubTab, setActiveSubTab] = useState<'info' | 'families' | 'belongings' | 'movements'>('info')
  const [showFamilyModal, setShowFamilyModal] = useState(false)
  const [showBelongingModal, setShowBelongingModal] = useState(false)
  const [familyForm, setFamilyForm] = useState({ name: '', relationship: '', phone: '', isPrimaryResponsible: false })
  const [belongingForm, setBelongingForm] = useState({ description: '', quantity: 1, condition: '' })
  const [deliverTo, setDeliverTo] = useState('')
  const [deliverId, setDeliverId] = useState<string | null>(null)

  const [showMoveModal, setShowMoveModal] = useState(false)
  const [chambers, setChambers] = useState<Chamber[]>([])
  const [selectedChamber, setSelectedChamber] = useState('')
  const [selectedPosition, setSelectedPosition] = useState('')
  const [moveLoading, setMoveLoading] = useState(false)

  const [documents, setDocuments] = useState<any[]>([
    { id: '1', name: 'Relatório_Policial.pdf', type: 'pdf', size: '2.3 MB', uploadedAt: new Date().toISOString(), uploadedBy: 'admin' },
    { id: '2', name: 'Foto_Corpo_001.jpg', type: 'img', size: '4.1 MB', uploadedAt: new Date().toISOString(), uploadedBy: 'tecnico' },
    { id: '3', name: 'Declaração_Óbito.doc', type: 'doc', size: '156 KB', uploadedAt: new Date().toISOString(), uploadedBy: 'admin' },
  ])

  const fetchData = () => {
    if (!id) return; setLoading(true); setError(null)
    Promise.all([
      getBodyById(id), getFamilies(id), getBelongings(id),
      getMovements({ page: 1, limit: 50 }),
      getAutopsies({ page: 1, limit: 50 }),
      getReleases({ page: 1, limit: 50 }),
      getBlocks({ page: 1, limit: 50 }),
    ])
      .then(([b, f, bel, mov, aut, rel, blk]) => {
        setBody(b); setFamilies(f); setBelongings(bel)
        setMovements(mov.data.filter((m: Movement) => m.bodyId === id))
        setAutopsies(aut.data.filter((a: Autopsy) => a.bodyId === id))
        setReleases(rel.data.filter((r: Release) => r.bodyId === id))
        setBlocks(blk.data.filter((bl: Block) => bl.bodyId === id))
      })
      .catch((err) => setError(err.response?.data?.error || 'Erro de ligação ao servidor'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [id])

  const handleAddFamily = async (e: React.FormEvent) => {
    e.preventDefault(); if (!id) return
    try {
      await createFamily(id, familyForm)
      setFamilies(await getFamilies(id))
      setShowFamilyModal(false)
      setFamilyForm({ name: '', relationship: '', phone: '', isPrimaryResponsible: false })
      toast.success('Familiar adicionado')
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erro ao adicionar familiar') }
  }

  const handleRemoveFamily = async (fid: string) => {
    try { await deleteFamily(fid); setFamilies(families.filter((f) => f.id !== fid)); toast.success('Familiar removido') }
    catch { toast.error('Erro ao remover familiar') }
  }

  const handleAddBelonging = async (e: React.FormEvent) => {
    e.preventDefault(); if (!id) return
    try {
      await createBelonging(id, belongingForm)
      setBelongings(await getBelongings(id))
      setShowBelongingModal(false)
      setBelongingForm({ description: '', quantity: 1, condition: '' })
      toast.success('Pertence adicionado')
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erro ao adicionar pertence') }
  }

  const handleDeliver = async () => {
    if (!deliverId || !deliverTo) return
    try {
      await deliverBelonging(deliverId, deliverTo)
      setBelongings(belongings.map((b) => b.id === deliverId ? { ...b, delivered: true, deliveredTo: deliverTo, deliveredAt: new Date().toISOString() } : b))
      setDeliverId(null); setDeliverTo('')
      toast.success('Pertence entregue')
    } catch { toast.error('Erro ao registar entrega') }
  }

  const handleUnblock = async (blockId: string) => {
    try { await unblockBlock(blockId); setBlocks(blocks.map((b) => b.id === blockId ? { ...b, unblocked: true } : b)); toast.success('Bloqueio removido') }
    catch { toast.error('Erro ao remover bloqueio') }
  }

  const handleMove = async () => {
    if (!id || !selectedChamber || !selectedPosition) return
    setMoveLoading(true)
    try {
      await updateChamberPosition(selectedChamber, selectedPosition, id)
      toast.success('Corpo movido com sucesso')
      setShowMoveModal(false)
      setSelectedChamber('')
      setSelectedPosition('')
      fetchData()
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erro ao mover corpo') }
    finally { setMoveLoading(false) }
  }

  const openMoveModal = async () => {
    setShowMoveModal(true)
    setSelectedChamber('')
    setSelectedPosition('')
    try {
      const ch = await getChambers({ limit: 100 })
      setChambers(Array.isArray(ch) ? ch : [])
    } catch { setChambers([]) }
  }

  const handleDeleteDocument = (docId: string) => {
    setDocuments(documents.filter((d) => d.id !== docId))
    toast.success('Documento removido')
  }

  const canManage = user?.role === 'admin' || user?.role === 'recepcionista'
  const canMove = user?.role === 'admin' || user?.role === 'tecnico'

  const selectedChamberData = chambers.find((c) => c.id === selectedChamber)
  const availablePositions = selectedChamberData?.positions?.filter((p) => p.status === 'livre' || (p.bodyId === id)) || []

  if (error) return <ConnectionError message={error} onRetry={fetchData} />
  if (loading) return <div className="animate-pulse space-y-4"><div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-64" /><div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl" /></div>
  if (!body) return <EmptyState icon="inventory_2" title="Corpo não encontrado" />

  const mainTabs = [
    { key: 'info' as const, label: 'Informações' },
    { key: 'autopsies' as const, label: `Autópsias (${autopsies.length})` },
    { key: 'release' as const, label: `Liberação (${releases.length})` },
    { key: 'documents' as const, label: 'Documentos' },
    { key: 'history' as const, label: 'Histórico' },
  ]

  const subTabs = [
    { key: 'info' as const, label: 'Dados Gerais' },
    { key: 'families' as const, label: `Familiares (${families.length})` },
    { key: 'belongings' as const, label: `Pertences (${belongings.length})` },
    { key: 'movements' as const, label: `Movimentos (${movements.length})` },
  ]

  return (
    <>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Link to="/bodies" className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
            <Icon name="arrow_back" className="text-3xl" />
          </Link>
          <div>
            <h1 className="text-gray-900 dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">{body.code}</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
              {body.identification?.identified ? 'Corpo Identificado' : 'Corpo Não Identificado'}
            </p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <StatusBadge status={body.status} />
          {blocks.filter((b) => !b.unblocked).length > 0 && (
            <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded flex items-center gap-1">
              <Icon name="lock" className="text-sm" />
              {blocks.filter((b) => !b.unblocked).length} bloqueio(s)
            </span>
          )}
        </div>
      </div>

      <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
        <div className="flex gap-6 overflow-x-auto">
          {mainTabs.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`pb-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${tab === t.key ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'info' && (
        <>
          <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
            <div className="flex gap-6">
              {subTabs.map((t) => (
                <button key={t.key} onClick={() => setActiveSubTab(t.key)}
                  className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeSubTab === t.key ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {activeSubTab === 'info' && (
            <Card>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div><label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Código</label><p className="text-base text-gray-900 dark:text-white font-mono">{body.code}</p></div>
                <div><label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Estado</label><StatusBadge status={body.status} /></div>
                <div><label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Nome</label><p className="text-base text-gray-900 dark:text-white">{body.identification?.name || <span className="text-gray-400">Não identificado</span>}</p></div>
                <div><label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Sexo</label><p className="text-base text-gray-900 dark:text-white">{body.identification?.gender || '-'}</p></div>
                <div><label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Idade</label><p className="text-base text-gray-900 dark:text-white">{body.identification?.age ? `${body.identification.age} anos` : '-'}</p></div>
                <div><label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Documento</label><p className="text-base text-gray-900 dark:text-white">{body.identification?.document || '-'}</p></div>
                <div><label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Origem</label><p className="text-base text-gray-900 dark:text-white">{body.origin || '-'}</p></div>
                <div><label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Data de Entrada</label><p className="text-base text-gray-900 dark:text-white">{formatDateTime(body.entryDate || body.createdAt)}</p></div>
                <div><label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Posição Atual</label><p className="text-base text-gray-900 dark:text-white">{body.currentPosition?.chamberCode ? `${body.currentPosition.chamberCode}/${body.currentPosition.positionCode}` : '-'}</p></div>
                <div><label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Tempo na Morgue</label><p className="text-base text-gray-900 dark:text-white">{Math.floor((Date.now() - new Date(body.entryDate || body.createdAt).getTime()) / 86400000)} dias</p></div>
                <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Observações</label><p className="text-base text-gray-900 dark:text-white">{body.observations || '-'}</p></div>
              </div>
            </Card>
          )}

          {activeSubTab === 'info' && body.currentPosition && (
            <Card className="border-blue-300 dark:border-blue-700 border-2">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Posição Atual</h2>
                  {canMove && (
                    <button onClick={openMoveModal} className="text-sm text-primary hover:underline flex items-center gap-1">
                      <Icon name="open_with" className="text-base" />Mover Corpo
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-gray-500 mb-1">Câmara</label><p className="text-base font-semibold">{body.currentPosition.chamberCode || body.currentPosition.chamberId || '-'}</p></div>
                  <div><label className="block text-sm font-medium text-gray-500 mb-1">Posição</label><p className="text-base font-semibold">{body.currentPosition.positionCode || '-'}</p></div>
                  <div><label className="block text-sm font-medium text-gray-500 mb-1">Temperatura</label><p className="text-base">-4°C</p></div>
                  <div><label className="block text-sm font-medium text-gray-500 mb-1">Tempo na Posição</label><p className="text-base">{Math.floor((Date.now() - new Date(body.entryDate || body.createdAt).getTime()) / 86400000)} dias</p></div>
                  <div><label className="block text-sm font-medium text-gray-500 mb-1">Desde</label><p className="text-base">{formatDateTime(body.entryDate || body.createdAt)}</p></div>
                </div>
              </div>
            </Card>
          )}

          {activeSubTab === 'info' && (
            <Card>
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Status e Bloqueios</h2>
                  <div className="flex gap-2">
                    {(user?.role === 'admin' || user?.role === 'policia') && (
                      <Link to={`/blocks/create?bodyId=${id}`} className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white rounded-lg text-sm hover:bg-primary/90">
                        <Icon name="add" className="text-lg" />Adicionar Bloqueio
                      </Link>
                    )}
                  </div>
                </div>
                <div className="mb-4">
                  <span className="block text-sm font-medium text-gray-500 mb-2">Status Atual</span>
                  <StatusBadge status={body.status} />
                </div>
                <div>
                  <span className="block text-sm font-medium text-gray-500 mb-2">Bloqueios Ativos</span>
                  {blocks.filter((b) => !b.unblocked).length === 0 ? (
                    <p className="text-sm text-gray-400">Nenhum bloqueio ativo</p>
                  ) : (
                    <div className="space-y-2">
                      {blocks.filter((b) => !b.unblocked).map((b) => (
                        <div key={b.id} className="flex items-start gap-3 p-3 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
                          <Icon name="block" className="text-red-500 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{b.reason}</p>
                            <p className="text-xs text-gray-500">{b.authority && `${b.authority} · `}{formatDateTime(b.blockedAt || b.createdAt)}</p>
                            {b.blockedBy && <p className="text-xs text-gray-400">Bloqueado por: {b.blockedBy}</p>}
                          </div>
                          {(user?.role === 'admin' || user?.role === 'policia') && (
                            <button onClick={() => handleUnblock(b.id)} className="text-xs text-primary hover:underline shrink-0">Remover</button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          )}

          {activeSubTab === 'families' && (
            <Card><div className="p-6"><div className="flex justify-between items-center mb-4"><h2 className="text-lg font-bold text-gray-900 dark:text-white">Familiares</h2>{canManage && <button onClick={() => setShowFamilyModal(true)} className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white rounded-lg text-sm hover:bg-primary/90"><Icon name="add" className="text-lg" />Adicionar</button>}</div>{families.length === 0 ? <EmptyState icon="family_history" title="Nenhum familiar registado" /> : <div className="space-y-3">{families.map((f) => <div key={f.id} className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-700"><div><p className="font-medium text-gray-900 dark:text-white">{f.name}{f.isPrimaryResponsible && <span className="text-xs text-primary ml-2">Principal</span>}</p><p className="text-sm text-gray-500 dark:text-gray-400">{f.relationship}{f.phone && ` · ${f.phone}`}</p></div>{canManage && <button onClick={() => handleRemoveFamily(f.id)} className="text-red-500 hover:text-red-700 text-sm">Remover</button>}</div>)}</div>}</div></Card>
          )}

          {activeSubTab === 'belongings' && (
            <Card><div className="p-6"><div className="flex justify-between items-center mb-4"><h2 className="text-lg font-bold text-gray-900 dark:text-white">Pertences Pessoais</h2>{canManage && <button onClick={() => setShowBelongingModal(true)} className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white rounded-lg text-sm hover:bg-primary/90"><Icon name="add" className="text-lg" />Adicionar</button>}</div>{belongings.length === 0 ? <EmptyState icon="luggage" title="Nenhum pertence registado" /> : <div className="space-y-3">{belongings.map((b) => <div key={b.id} className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-700"><div><p className="font-medium text-gray-900 dark:text-white">{b.description} <span className="text-sm text-gray-500">x{b.quantity}</span></p><p className="text-sm text-gray-500 dark:text-gray-400">{b.condition && `${b.condition} · `}{b.delivered ? `Entregue a ${b.deliveredTo} em ${formatDateTime(b.deliveredAt)}` : 'Não entregue'}</p></div>{!b.delivered && canManage && <button onClick={() => setDeliverId(b.id)} className="text-primary hover:text-primary/80 text-sm">Entregar</button>}</div>)}</div>}</div></Card>
          )}

          {activeSubTab === 'movements' && (
            <Card><div className="p-6"><h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Movimentos</h2>{movements.length === 0 ? <EmptyState icon="timeline" title="Nenhum movimento registado" /> : <div className="space-y-3">{movements.map((m) => <div key={m.id} className="flex items-center gap-4 p-4 rounded-lg border border-gray-200 dark:border-gray-700"><Icon name="swap_horiz" className="text-primary" /><div className="flex-1"><p className="font-medium text-gray-900 dark:text-white">{m.type}</p><p className="text-sm text-gray-500 dark:text-gray-400">{m.fromPosition?.chamberCode ? `De: ${m.fromPosition.chamberCode}${m.fromPosition.positionCode ? `/${m.fromPosition.positionCode}` : ''}` : m.fromPosition?.chamberId ? `De: ${m.fromPosition.chamberId}` : ''}{m.toPosition?.chamberCode ? ` Para: ${m.toPosition.chamberCode}${m.toPosition.positionCode ? `/${m.toPosition.positionCode}` : ''}` : m.toPosition?.chamberId ? ` Para: ${m.toPosition.chamberId}` : ''}</p></div><span className="text-xs text-gray-400">{formatDateTime(m.performedAt || m.createdAt)}</span></div>)}</div>}</div></Card>
          )}
        </>
      )}

      {tab === 'autopsies' && (
        <Card><div className="p-6"><h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Autópsias</h2>{autopsies.length === 0 ? <EmptyState icon="science" title="Nenhuma autópsia registada" /> : <div className="space-y-3">{autopsies.map((a) => <Link key={a.id} to={`/autopsies/${a.id}`} className="block p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"><div className="flex items-center justify-between mb-2"><span className="font-medium text-gray-900 dark:text-white">{a.id.slice(0, 8)}...</span><StatusBadge status={a.status} /></div><p className="text-sm text-gray-500">Agendada: {a.scheduledDate ? formatDateTime(a.scheduledDate) : '-'}{a.doctorId && ` · Médico: ${a.doctorId}`}</p>{a.report?.causeOfDeath && <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">Causa: {a.report.causeOfDeath}</p>}</Link>)}</div>}</div></Card>
      )}

      {tab === 'release' && (
        <div className="space-y-6">
          <Card><div className="p-6"><h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Liberações</h2>{releases.length === 0 ? <EmptyState icon="check_circle" title="Nenhuma liberação registada" /> : <div className="space-y-3">{releases.map((r) => <Link key={r.id} to={`/releases/${r.id}`} className="block p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"><div className="flex items-center justify-between mb-2"><span className="font-medium text-gray-900 dark:text-white">Liberação {r.id.slice(0, 8)}...</span><StatusBadge status={r.status} /></div><p className="text-sm text-gray-500">{r.requestedBy?.name && `Solicitante: ${r.requestedBy.name}${r.requestedBy.relationship ? ` (${r.requestedBy.relationship})` : ''}`}{r.authorizedAt && ` · Autorizada: ${formatDateTime(r.authorizedAt)}`}</p>{r.releasedAt && <p className="text-sm text-gray-500">Saída: {formatDateTime(r.releasedAt)}</p>}</Link>)}</div>}</div></Card>

          <Card><div className="p-6"><h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Bloqueios</h2>{blocks.length === 0 ? <EmptyState icon="lock" title="Nenhum bloqueio registado" /> : <div className="space-y-3">{blocks.map((b) => <div key={b.id} className="p-4 rounded-lg border border-gray-200 dark:border-gray-700"><div className="flex items-center justify-between mb-2"><span className="font-medium text-gray-900 dark:text-white">{b.reason}</span>{b.unblocked ? <StatusBadge status="concluida" /> : <StatusBadge status="pendente" />}</div><p className="text-sm text-gray-500">{b.authority && `Autoridade: ${b.authority}`}{b.document && ` · Doc: ${b.document}`}{b.blockedAt && ` · ${formatDateTime(b.blockedAt)}`}</p>{!b.unblocked && canManage && <button onClick={() => handleUnblock(b.id)} className="mt-2 text-sm text-primary hover:underline">Remover bloqueio</button>}</div>)}</div>}</div></Card>
        </div>
      )}

      {tab === 'documents' && (
        <Card>
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Documentos</h2>
              <label className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg cursor-pointer hover:bg-primary/90 text-sm">
                <Icon name="upload" className="text-lg" />Adicionar Documento
                <input type="file" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setDocuments([...documents, { id: String(Date.now()), name: f.name, type: f.name.split('.').pop(), size: `${(f.size / 1024 / 1024).toFixed(1)} MB`, uploadedAt: new Date().toISOString(), uploadedBy: user?.username || 'user' }]); toast.success('Documento adicionado') } }} />
              </label>
            </div>

            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center mb-6 hover:border-primary/50 transition-colors cursor-pointer"
              onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) { setDocuments([...documents, { id: String(Date.now()), name: f.name, type: f.name.split('.').pop(), size: `${(f.size / 1024 / 1024).toFixed(1)} MB`, uploadedAt: new Date().toISOString(), uploadedBy: user?.username || 'user' }]); toast.success('Documento adicionado') } }}>
              <Icon name="cloud_upload" className="text-4xl text-gray-400 mb-2" />
              <p className="text-sm text-gray-500">Arraste ficheiros para aqui ou clique para anexar</p>
            </div>

            {documents.length === 0 ? (
              <EmptyState icon="description" title="Nenhum documento anexado" />
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {documents.map((doc) => {
                  const typeIcon = doc.type === 'pdf' ? 'picture_as_pdf' : doc.type === 'img' || doc.type === 'jpg' || doc.type === 'png' ? 'image' : 'description'
                  const color = doc.type === 'pdf' ? 'text-red-500' : doc.type === 'img' || doc.type === 'jpg' || doc.type === 'png' ? 'text-blue-500' : 'text-gray-500'
                  return (
                    <div key={doc.id} className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
                      <div className="flex flex-col items-center text-center">
                        <Icon name={typeIcon} className={`text-4xl ${color} mb-2`} />
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate w-full">{doc.name}</p>
                        <p className="text-xs text-gray-400 mt-1">{doc.size}</p>
                        <p className="text-xs text-gray-400">{doc.uploadedBy} · {formatDateTime(doc.uploadedAt)}</p>
                        <div className="flex gap-3 mt-3">
                          <button onClick={() => toast.success(`A abrir ${doc.name}`)} className="text-xs text-primary hover:underline">Visualizar</button>
                          <button onClick={() => toast.success(`A descarregar ${doc.name}`)} className="text-xs text-primary hover:underline">Descarregar</button>
                          {(user?.role === 'admin') && (
                            <button onClick={() => handleDeleteDocument(doc.id)} className="text-xs text-red-500 hover:underline">Excluir</button>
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
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Histórico de Auditoria</h2>
            {movements.length === 0 && blocks.length === 0 && autopsies.length === 0 && releases.length === 0 ? (
              <EmptyState icon="history" title="Nenhum evento registado" description="O histórico será preenchido à medida que ações forem realizadas neste corpo." />
            ) : (
              <div className="relative space-y-0">
                {[...movements.map((m) => ({ type: 'movimento' as const, date: m.performedAt || m.createdAt, data: m })),
                  ...blocks.map((b) => ({ type: 'bloqueio' as const, date: b.blockedAt || b.createdAt, data: b })),
                  ...releases.map((r) => ({ type: 'liberacao' as const, date: r.createdAt, data: r })),
                ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((event, idx, arr) => {
                  const isLast = idx === arr.length - 1
                  const icon = event.type === 'movimento' ? 'swap_horiz' : event.type === 'bloqueio' ? 'lock' : 'check_circle'
                  const color = event.type === 'movimento' ? 'text-blue-500 bg-blue-100' : event.type === 'bloqueio' ? 'text-red-500 bg-red-100' : 'text-green-500 bg-green-100'
                  return (
                    <div key={`${event.type}-${event.data.id}`} className="relative flex gap-4 pb-6">
                      {!isLast && <div className="absolute left-5 top-10 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-600" />}
                      <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${color}`}>
                        <Icon name={icon} className="text-xl" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">{event.type}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(event.date)}</p>
                        {event.type === 'movimento' && <p className="text-xs text-gray-500 mt-1">{event.data.type}: {event.data.fromPosition?.chamberCode || ''}{event.data.toPosition?.chamberCode ? ` → ${event.data.toPosition.chamberCode}/${event.data.toPosition.positionCode}` : ''}</p>}
                        {event.type === 'bloqueio' && <p className="text-xs text-gray-500 mt-1">{event.data.reason}{event.data.authority ? ` (${event.data.authority})` : ''}</p>}
                        {event.type === 'liberacao' && <p className="text-xs text-gray-500 mt-1">{event.data.status}{event.data.authorizedAt ? ` · Autorizada: ${formatDateTime(event.data.authorizedAt)}` : ''}</p>}
                      </div>
                    </div>
                  )
                })}
                <div className="relative flex gap-4 pb-0">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-gray-100 dark:bg-gray-700">
                    <Icon name="login" className="text-xl text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Entrada na Morgue</p>
                    <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(body.entryDate || body.createdAt)}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}

      <Modal open={showFamilyModal} onClose={() => setShowFamilyModal(false)} title="Adicionar Familiar">
        <form onSubmit={handleAddFamily} className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Nome</label><input required value={familyForm.name} onChange={(e) => setFamilyForm({ ...familyForm, name: e.target.value })} className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" /></div>
          <div><label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Parentesco</label><input value={familyForm.relationship} onChange={(e) => setFamilyForm({ ...familyForm, relationship: e.target.value })} className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" /></div>
          <div><label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Telefone</label><input value={familyForm.phone} onChange={(e) => setFamilyForm({ ...familyForm, phone: e.target.value })} className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" /></div>
          <label className="flex items-center gap-2"><input type="checkbox" checked={familyForm.isPrimaryResponsible} onChange={(e) => setFamilyForm({ ...familyForm, isPrimaryResponsible: e.target.checked })} className="rounded border-gray-300" /><span className="text-sm text-gray-600 dark:text-gray-300">Responsável Principal</span></label>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowFamilyModal(false)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90">Adicionar</button>
          </div>
        </form>
      </Modal>

      <Modal open={showBelongingModal} onClose={() => setShowBelongingModal(false)} title="Adicionar Pertence">
        <form onSubmit={handleAddBelonging} className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Descrição</label><input required value={belongingForm.description} onChange={(e) => setBelongingForm({ ...belongingForm, description: e.target.value })} className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Quantidade</label><input type="number" min={1} value={belongingForm.quantity} onChange={(e) => setBelongingForm({ ...belongingForm, quantity: Number(e.target.value) })} className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" /></div>
            <div><label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Estado</label><input value={belongingForm.condition} onChange={(e) => setBelongingForm({ ...belongingForm, condition: e.target.value })} className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" placeholder="Bom, Danificado..." /></div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowBelongingModal(false)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90">Adicionar</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deliverId} onClose={() => setDeliverId(null)} title="Registar Entrega">
        <div className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Entregue a</label><input value={deliverTo} onChange={(e) => setDeliverTo(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" placeholder="Nome do responsável" /></div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setDeliverId(null)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Cancelar</button>
            <button onClick={handleDeliver} disabled={!deliverTo} className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50">Confirmar Entrega</button>
          </div>
        </div>
      </Modal>

      <Modal open={showMoveModal} onClose={() => setShowMoveModal(false)} title="Mover Corpo">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Câmara de Destino</label>
            <select value={selectedChamber} onChange={(e) => { setSelectedChamber(e.target.value); setSelectedPosition('') }}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2">
              <option value="">Selecione uma câmara</option>
              {chambers.map((c) => {
                const availableCount = c.positions?.filter((p) => p.status === 'livre' || p.bodyId === id).length || 0
                return <option key={c.id} value={c.id}>{c.code} ({availableCount} posições disponíveis)</option>
              })}
            </select>
          </div>
          {selectedChamber && (
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Posição</label>
              <div className="grid grid-cols-5 gap-2">
                {availablePositions.map((p) => (
                  <button key={p.code} onClick={() => setSelectedPosition(p.code)}
                    className={`p-3 rounded-lg border text-center text-sm font-medium transition-colors ${
                      selectedPosition === p.code
                        ? 'border-primary bg-primary/10 text-primary'
                        : p.status === 'livre'
                          ? 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-primary'
                          : 'border-green-300 bg-green-50 text-green-700'
                    }`}>
                    {p.code}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowMoveModal(false)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Cancelar</button>
            <button onClick={handleMove} disabled={!selectedChamber || !selectedPosition || moveLoading}
              className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50">
              {moveLoading ? 'A mover...' : 'Mover Corpo'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  )
}
