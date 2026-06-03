import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getReleases, createRelease, authorizeRelease, completeRelease } from '../../services/release.service'
import { getBodies } from '../../services/body.service'
import type { Release, Body } from '../../types'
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

export function ReleasesList() {
  const [searchParams] = useSearchParams()
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<Release[]>([])
  const [bodies, setBodies] = useState<Body[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [createForm, setCreateForm] = useState({ bodyId: '', requesterName: '', requesterDocument: '', requesterRelationship: '' })

  const fetchData = () => {
    setLoading(true)
    setError(null)
    Promise.all([getReleases({ page, limit: 20 }), getBodies({ limit: 200 })])
      .then(([r, b]) => { setData(r.data); setTotal(r.total); setBodies(b.data) })
      .catch((err) => setError(err.response?.data?.error || 'Erro de ligação ao servidor'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    const acao = searchParams.get('acao')
    if (acao === 'emitir') setShowCreate(true)
  }, [searchParams])

  useEffect(() => { fetchData() }, [page])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createRelease({
        bodyId: createForm.bodyId,
        requestedBy: {
          name: createForm.requesterName || undefined,
          document: createForm.requesterDocument || undefined,
          relationship: createForm.requesterRelationship || undefined,
        },
      })
      setShowCreate(false)
      setCreateForm({ bodyId: '', requesterName: '', requesterDocument: '', requesterRelationship: '' })
      toast.success('Solicitação criada')
      fetchData()
    } catch (err: any) { toast.error(err.response?.data?.message || err.response?.data?.error || 'Erro') }
  }

  const handleAuthorize = async (id: string) => {
    try { await authorizeRelease(id); toast.success('Liberação autorizada'); fetchData() }
    catch (err: any) { toast.error(err.response?.data?.error || 'Erro') }
  }

  const handleComplete = async (id: string) => {
    try { await completeRelease(id); toast.success('Liberação concluída'); fetchData() }
    catch (err: any) { toast.error(err.response?.data?.error || 'Erro') }
  }

  const canCreate = user?.role === 'admin' || user?.role === 'funeraria'
  const canAuthorize = user?.role === 'admin' || user?.role === 'administrativo'

  const columns: Column<Release>[] = [
    { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs">{r.id.slice(-8)}</span> },
    { key: 'bodyId', header: 'Corpo', render: (r) => bodies.find((b) => b.id === r.bodyId)?.code || r.bodyId?.slice(-8) || '-' },
    { key: 'requestedBy', header: 'Requerente', render: (r) => r.requestedBy?.name || '-' },
    { key: 'status', header: 'Estado', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'createdAt', header: 'Data', render: (r) => r.createdAt ? formatDate(r.createdAt) : '-' },
    { key: 'actions', header: 'Ações', render: (r) => (
      <div className="flex gap-2">
        {r.status === 'pendente' && canAuthorize && (
          <button onClick={() => handleAuthorize(r.id)} className="text-green-600 hover:text-green-800 text-sm">Autorizar</button>
        )}
        {r.status === 'autorizada' && (
          <button onClick={() => handleComplete(r.id)} className="text-primary hover:text-primary/80 text-sm">Concluir</button>
        )}
      </div>
    )},
  ]

  if (error) return <ConnectionError message={error} onRetry={fetchData} />

  return (
    <>
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-gray-900 dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">Liberações</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{total} registo(s)</p>
        </div>
        {canCreate && (
          <button onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
            <Icon name="add" className="text-xl" />Solicitar
          </button>
        )}
      </div>

      <Card>
        {loading ? (
          <div className="animate-pulse p-6 space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-10 bg-gray-200 dark:bg-gray-700 rounded" />)}</div>
        ) : data.length === 0 ? (
          <EmptyState icon="check_circle" title="Nenhuma liberação encontrada" />
        ) : (
          <Table columns={columns} data={data} keyExtractor={(r) => r.id} />
        )}
      </Card>
      <Pagination page={page} limit={20} total={total} onPageChange={setPage} />

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Solicitar Liberação">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Corpo</label>
            <select required value={createForm.bodyId} onChange={(e) => setCreateForm({ ...createForm, bodyId: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2">
              <option value="">Selecione</option>
              {bodies.filter((b) => b.status !== 'saiu').map((b) => (
                <option key={b.id} value={b.id}>{b.code} - {b.identification?.name || 'Não identificado'}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Nome do Requerente</label>
            <input value={createForm.requesterName} onChange={(e) => setCreateForm({ ...createForm, requesterName: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Documento</label>
              <input value={createForm.requesterDocument} onChange={(e) => setCreateForm({ ...createForm, requesterDocument: e.target.value })}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Parentesco</label>
              <input value={createForm.requesterRelationship} onChange={(e) => setCreateForm({ ...createForm, requesterRelationship: e.target.value })}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg">Solicitar</button>
          </div>
        </form>
      </Modal>
    </>
  )
}
