import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../../services/api'
import { authorizeRelease, rejectRelease, completeRelease, cancelRelease, getReleaseById } from '../../services/release.service'
import { getCadaverById } from '../../services/body.service'
import { getFamiliaresByCadaver } from '../../services/family.service'
import { getAutopsies } from '../../services/autopsy.service'
import { isReservedSegment, RESERVED_RELEASE_IDS } from '../../utils/routePaths'
import type { Release, Body, Autopsy, Block, Family } from '../../types'
import { useAuthStore } from '../../store/authStore'
import { Card } from '../../components/common/Card'
import { Modal } from '../../components/common/Modal'
import { ConnectionError } from '../../components/common/ConnectionError'
import { StatusBadge } from '../../components/common/StatusBadge'
import { formatDateTime } from '../../utils/formatters'
import toast from 'react-hot-toast'
import { Icon } from '../../components/common/Icon'

interface DocFile {
  id: string
  name: string
  type: string
  size: string
  uploadedAt: string
  url: string
}

export function ReleaseDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const canAuthorize = user?.perfil === 'Administrador Nacional' || user?.role === 'administrativo' || user?.role === 'admin'

  const [release, setRelease] = useState<Release | null>(null)
  const [body, setBody] = useState<Body | null>(null)
  const [autopsies, setAutopsies] = useState<Autopsy[]>([])
  const [blocks, setBlocks] = useState<Block[]>([])
  const [families, setFamilies] = useState<Family[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const [documents, setDocuments] = useState<DocFile[]>([])
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [showCompleteModal, setShowCompleteModal] = useState(false)
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [completeForm, setCompleteForm] = useState({
    releaseDate: new Date().toISOString().slice(0, 16),
    responsible: '',
    observations: '',
  })

  const fetchData = () => {
    if (!id) return
    setLoading(true)
    setError(null)
    getReleaseById(id)
      .then((guia) => {
        const release: Release = { 
          ...guia,
          status: 'ativo',
        }
        setRelease(release)
        const cadaverId = (guia as any).bodyId ?? (guia as any).cadaverId
        if (!cadaverId) return
        return Promise.all([
          getCadaverById(cadaverId),
          getAutopsies({ limit: 50 }),
          getFamiliaresByCadaver(cadaverId),
        ]).then(([cadaver, autopsiasRes, familiares]) => {
          setBody({
            id: cadaver.id,
            code: cadaver.idUnicoNacional,
            createdAt: cadaver.createdAt,
            identification: { name: cadaver.nome, document: cadaver.numeroBI },
          })
          setAutopsies(
            autopsiasRes.data.filter(
              (a) => a.bodyId === cadaverId || (a as { cadaverId?: string }).cadaverId === cadaverId,
            ),
          )
          setBlocks(cadaver.bloqueioJudicial ? [{ id: cadaver.id, bodyId: cadaver.id, reason: cadaver.motivoBloqueio || 'Bloqueio judicial', createdAt: cadaver.createdAt }] : [])
          const families: Family[] = (familiares as any[]).map((f) => ({
            id: f.id,
            cadaverId: f.cadaverId,
            nome: f.nome,
            numeroBI: f.numeroBI,
            telefone: f.telefone,
            grauParentesco: f.grauParentesco,
          }))
          setFamilies(families)
        })
      })
      .catch((err) => setError(err.response?.data?.error || err.response?.data?.message || 'Erro de ligação ao servidor'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (isReservedSegment(id, RESERVED_RELEASE_IDS)) {
      navigate(id === 'emitir' ? '/releases?acao=emitir' : '/releases?acao=verificar', { replace: true })
      return
    }
    fetchData()
  }, [id])

  const handleAuthorize = async () => {
    try {
      await authorizeRelease(id!)
      toast.success('Liberação autorizada')
      setShowAuthModal(false)
      fetchData()
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erro')
    }
  }

  const handleReject = async () => {
    if (!rejectReason.trim()) return
    try {
      await rejectRelease(id!, rejectReason)
      toast.success('Liberação rejeitada')
      setShowRejectModal(false)
      setRejectReason('')
      fetchData()
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erro')
    }
  }

  const handleComplete = async () => {
    try {
      await api.put('/guias-saida/' + id + '/complete', {
        releasedAt: completeForm.releaseDate,
        releasedBy: completeForm.responsible,
        observations: completeForm.observations,
      })
      toast.success('Saída registrada')
      setShowCompleteModal(false)
      fetchData()
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erro')
    }
  }

  const handleCancel = async () => {
    try {
      await cancelRelease(id!)
      toast.success('Liberação cancelada')
      setShowCancelModal(false)
      fetchData()
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erro')
    }
  }

  const handleDocUpload = () => {
    const newDoc: DocFile = {
      id: Date.now().toString(),
      name: `documento_${(documents.length + 1).toString().padStart(2, '0')}.pdf`,
      type: 'application/pdf',
      size: `${(Math.random() * 5 + 0.5).toFixed(1)} MB`,
      uploadedAt: new Date().toISOString(),
      url: '#',
    }
    setDocuments([...documents, newDoc])
    toast.success('Documento adicionado')
  }

  const handleDeleteDoc = (docId: string) => {
    setDocuments(documents.filter((d) => d.id !== docId))
    toast.success('Documento removido')
  }

  if (error) return <ConnectionError message={error} onRetry={fetchData} />
  if (loading || !release) return <div className="animate-pulse space-y-6"><div className="h-8 bg-surface-container-high rounded w-64" /><div className="h-64 bg-surface-container-high rounded-xl" /></div>

  return (
    <>
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div>
          <button onClick={() => navigate('/releases')} className="text-sm text-on-surface-variant hover:text-primary mb-2 flex items-center gap-1">
            <Icon name="arrow_back" className="text-base" />
            Voltar
          </button>
          <h1 className="text-on-surface text-2xl font-bold">Liberação</h1>
          <p className="text-on-surface-variant text-sm flex items-center gap-2 mt-1">
            <StatusBadge status={release.status} /> · {release.createdAt ? formatDateTime(release.createdAt) : ''}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <div className="p-4">
            <p className="text-on-surface-variant text-sm">Corpo</p>
            <p className="text-base font-semibold mt-1">{body?.code || release.bodyId}</p>
            {body?.identification?.name && <p className="text-sm text-on-surface-variant">{body.identification.name}</p>}
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <p className="text-on-surface-variant text-sm">Solicitante</p>
            <p className="text-base font-semibold mt-1">{release.requestedBy?.name || '-'}</p>
            {release.requestedBy?.document && <p className="text-sm text-on-surface-variant">{release.requestedBy.document}</p>}
            {release.requestedBy?.relationship && <p className="text-sm text-on-surface-variant">{release.requestedBy.relationship}</p>}
          </div>
        </Card>
      </div>

      <Card>
        <div className="p-6">
          <h2 className="text-lg font-semibold mb-4">Checklist de Liberação</h2>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Icon name={body?.identification?.identified ? 'check_circle' : 'cancel'} className={`text-lg mt-0.5 ${body?.identification?.identified ? 'text-status-available' : 'text-error'}`} />
              <div>
                <p className="text-sm font-medium">Corpo identificado</p>
                {!body?.identification?.identified && <p className="text-xs text-error">Corpo não identificado</p>}
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Icon name={autopsies.length === 0 || autopsies.every((a) => a.status === 'concluida') ? 'check_circle' : 'cancel'} className={`text-lg mt-0.5 ${autopsies.length === 0 || autopsies.every((a) => a.status === 'concluida') ? 'text-status-available' : 'text-error'}`} />
              <div>
                <p className="text-sm font-medium">Autópsia concluída {autopsies.length === 0 ? <span className="text-on-surface-variant font-normal">(não necessária)</span> : ''}</p>
                {autopsies.filter((a) => a.status !== 'concluida').length > 0 && (
                  <p className="text-xs text-error">{autopsies.filter((a) => a.status !== 'concluida').length} autópsia(s) pendente(s)</p>
                )}
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Icon name={blocks.filter((b) => !b.unblocked).length === 0 ? 'check_circle' : 'cancel'} className={`text-lg mt-0.5 ${blocks.filter((b) => !b.unblocked).length === 0 ? 'text-status-available' : 'text-error'}`} />
              <div>
                <p className="text-sm font-medium">Sem bloqueios ativos</p>
                {blocks.filter((b) => !b.unblocked).length > 0 && (
                  <div className="mt-1 space-y-1">
                    {blocks.filter((b) => !b.unblocked).map((b) => (
                      <p key={b.id} className="text-xs text-error flex items-center gap-1">
                        <Icon name="block" className="text-xs" />
                        {b.reason}{b.authority ? ` - ${b.authority}` : ''}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Icon name="check_circle" className="text-lg mt-0.5 text-status-available" />
              <div>
                <p className="text-sm font-medium">Documentação completa</p>
                <p className="text-xs text-status-available">Verificação pendente</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Icon name={families.length > 0 ? 'check_circle' : 'cancel'} className={`text-lg mt-0.5 ${families.length > 0 ? 'text-status-available' : 'text-error'}`} />
              <div>
                <p className="text-sm font-medium">Familiar autorizado</p>
                {families.length === 0
                  ? <p className="text-xs text-error">Nenhum familiar cadastrado</p>
                  : <p className="text-xs text-status-available">{families.length} familiar(es) cadastrado(s)</p>
                }
              </div>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Documentos Anexados</h2>
            {canAuthorize && (
              <button onClick={handleDocUpload}
                className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white rounded-lg text-sm hover:bg-primary/90">
                <Icon name="add" className="text-lg" />Adicionar Documento
              </button>
            )}
          </div>
          {canAuthorize && (
            <div className="border-2 border-dashed border-outline-variant rounded-lg p-6 text-center mb-4">
              <Icon name="cloud_upload" className="text-3xl text-on-surface-variant opacity-50 mb-2" />
              <p className="text-sm text-on-surface-variant mb-1">Arraste ficheiros ou clique para selecionar</p>
              <p className="text-xs text-on-surface-variant/50">PDF, JPG, PNG · Máx 10MB</p>
            </div>
          )}
          {documents.length === 0 ? (
            <div className="text-center py-6">
              <Icon name="folder_open" className="text-3xl text-on-surface-variant opacity-30" />
              <p className="text-sm text-on-surface-variant mt-2">Nenhum documento anexado</p>
              <p className="text-xs text-on-surface-variant/50">Adicione documentos relacionados à liberação</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.map((doc) => (
                <div key={doc.id} className="border border-outline-variant rounded-lg p-3">
                  <div className="flex items-center gap-3 mb-2">
                    <Icon name={doc.type.startsWith('image') ? 'image' : 'description'} className="text-2xl text-primary" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{doc.name}</p>
                      <p className="text-xs text-on-surface-variant/50">{doc.size} · {formatDateTime(doc.uploadedAt)}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="text-xs text-primary hover:underline flex items-center gap-1">
                      <Icon name="visibility" className="text-sm" />Ver
                    </button>
                    <button className="text-xs text-primary hover:underline flex items-center gap-1">
                      <Icon name="download" className="text-sm" />Baixar
                    </button>
                    {(user?.perfil === 'Administrador Nacional' || user?.role === 'admin') && (
                      <button onClick={() => handleDeleteDoc(doc.id)} className="text-xs text-error hover:underline flex items-center gap-1">
                        <Icon name="delete" className="text-sm" />Excluir
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {release.status === 'pendente' && canAuthorize && blocks.filter((b) => !b.unblocked).length === 0 && (
        <div className="flex gap-3">
          <button onClick={() => setShowAuthModal(true)}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-status-available text-on-primary rounded-lg font-medium hover:bg-status-available/90">
            <Icon name="check_circle" />Autorizar Liberação
          </button>
          <button onClick={() => setShowRejectModal(true)}
            className="flex items-center gap-2 px-4 py-3 border border-error text-error rounded-lg font-medium hover:bg-error/10">
            <Icon name="cancel" />Rejeitar
          </button>
        </div>
      )}

      {release.status === 'autorizada' && canAuthorize && (
        <div className="flex flex-wrap gap-3">
          <button onClick={() => setShowCompleteModal(true)}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-status-available text-on-primary rounded-lg font-medium hover:bg-status-available/90">
            <Icon name="logout" />Registrar Saída
          </button>
          <button onClick={() => window.open('/termo-liberacao.pdf', '_blank')}
            className="flex items-center gap-2 px-4 py-3 border border-primary text-primary rounded-lg font-medium hover:bg-primary/5">
            <Icon name="print" />Imprimir Termo
          </button>
          <button onClick={() => setShowCancelModal(true)}
            className="flex items-center gap-2 px-4 py-3 border border-error text-error rounded-lg font-medium hover:bg-error/10">
            <Icon name="cancel" />Cancelar
          </button>
        </div>
      )}

      {release.observations && (
        <Card>
          <div className="p-4">
            <p className="text-on-surface-variant text-sm mb-1">Observações</p>
            <p className="text-sm text-on-surface whitespace-pre-wrap">{release.observations}</p>
          </div>
        </Card>
      )}

      <Modal open={showAuthModal} onClose={() => setShowAuthModal(false)} title="Confirmar Autorização">
        <div className="space-y-4">
          <p className="text-sm text-on-surface">Tem certeza que deseja autorizar esta liberação?</p>
          <p className="text-sm text-on-surface-variant">O corpo {body?.code || ''} será liberado para {release.requestedBy?.name || 'o solicitante'}.</p>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowAuthModal(false)} className="px-4 py-2 text-sm border border-outline-variant rounded-lg">Cancelar</button>
            <button onClick={handleAuthorize} className="px-4 py-2 text-sm bg-status-available text-on-primary rounded-lg hover:bg-status-available/90">Confirmar</button>
          </div>
        </div>
      </Modal>

      <Modal open={showRejectModal} onClose={() => setShowRejectModal(false)} title="Rejeitar Liberação">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-on-surface mb-2">Motivo da Rejeição</label>
            <textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} rows={3}
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" placeholder="Descreva o motivo..." />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowRejectModal(false)} className="px-4 py-2 text-sm border border-outline-variant rounded-lg">Cancelar</button>
            <button onClick={handleReject} disabled={!rejectReason.trim()}
              className="px-4 py-2 text-sm bg-error text-on-error rounded-lg hover:bg-error/90 disabled:opacity-50">Rejeitar</button>
          </div>
        </div>
      </Modal>

      <Modal open={showCompleteModal} onClose={() => setShowCompleteModal(false)} title="Registrar Saída">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-on-surface mb-2">Data/Hora de Saída</label>
            <input type="datetime-local" value={completeForm.releaseDate}
              onChange={(e) => setCompleteForm({ ...completeForm, releaseDate: e.target.value })}
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-on-surface mb-2">Responsável pela Retirada</label>
            <input value={completeForm.responsible}
              onChange={(e) => setCompleteForm({ ...completeForm, responsible: e.target.value })}
              placeholder="Nome do responsável"
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-on-surface mb-2">Observações</label>
            <textarea value={completeForm.observations}
              onChange={(e) => setCompleteForm({ ...completeForm, observations: e.target.value })}
              rows={2} className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowCompleteModal(false)} className="px-4 py-2 text-sm border border-outline-variant rounded-lg">Cancelar</button>
            <button onClick={handleComplete}
              className="px-4 py-2 text-sm bg-status-available text-on-primary rounded-lg hover:bg-status-available/90">Confirmar Saída</button>
          </div>
        </div>
      </Modal>

      <Modal open={showCancelModal} onClose={() => setShowCancelModal(false)} title="Cancelar Liberação">
        <div className="space-y-4">
          <p className="text-sm text-on-surface">Tem certeza que deseja cancelar esta liberação?</p>
          <p className="text-sm text-error">Esta ação não pode ser desfeita.</p>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowCancelModal(false)} className="px-4 py-2 text-sm border border-outline-variant rounded-lg">Voltar</button>
            <button onClick={handleCancel} className="px-4 py-2 text-sm bg-error text-on-error rounded-lg hover:bg-error/90">Confirmar Cancelamento</button>
          </div>
        </div>
      </Modal>
    </>
  )
}
