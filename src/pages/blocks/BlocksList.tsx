import { useState, useEffect } from 'react'
import { getBlocks, createBlock, unblockBlock } from '../../services/block.service'
import { getBodies } from '../../services/body.service'
import type { Block, Body } from '../../types'
import { Card } from '../../components/common/Card'
import { Table, type Column } from '../../components/common/Table'
import { Pagination } from '../../components/common/Pagination'
import { Modal } from '../../components/common/Modal'
import { EmptyState } from '../../components/common/EmptyState'
import { ConnectionError } from '../../components/common/ConnectionError'
import { useAuthStore } from '../../store/authStore'
import { formatDate } from '../../utils/formatters'
import { Icon } from '../../components/common/Icon'
import toast from 'react-hot-toast'

export function BlocksList() {
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<Block[]>([])
  const [bodies, setBodies] = useState<Body[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [createForm, setCreateForm] = useState({ bodyId: '', reason: '', authority: '', document: '' })

  const fetchData = () => {
    setLoading(true)
    setError(null)
    Promise.all([getBlocks({ page, limit: 20 }), getBodies({ limit: 200 })])
      .then(([b, bodiesRes]) => { setData(b.data); setTotal(b.total); setBodies(bodiesRes.data) })
      .catch((err) => setError(err.response?.data?.error || 'Erro de ligação ao servidor'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [page])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createBlock(createForm)
      setShowCreate(false)
      setCreateForm({ bodyId: '', reason: '', authority: '', document: '' })
      toast.success('Bloqueio criado')
      fetchData()
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erro') }
  }

  const handleUnblock = async (id: string) => {
    try { await unblockBlock(id); toast.success('Bloqueio removido'); fetchData() }
    catch (err: any) { toast.error(err.response?.data?.error || 'Erro') }
  }

  const canCreate = user?.role === 'admin' || user?.role === 'policia'
  const canUnblock = user?.role === 'admin' || user?.role === 'policia'

  const columns: Column<Block>[] = [
    { key: 'id', header: 'ID', render: (b) => <span className="font-mono text-xs">{b.id.slice(-8)}</span> },
    { key: 'bodyId', header: 'Corpo', render: (b) => bodies.find((b2) => b2.id === b.bodyId)?.code || b.bodyId.slice(-8) },
    { key: 'reason', header: 'Motivo' },
    { key: 'authority', header: 'Autoridade', render: (b) => b.authority || '-' },
    { key: 'createdAt', header: 'Data', render: (b) => formatDate(b.createdAt) },
    { key: 'unblocked', header: 'Estado', render: (b) => (b.unblocked ? <span className="text-green-600">Removido</span> : <span className="text-red-600">Ativo</span>) },
    { key: 'actions', header: 'Ações', render: (b) => !b.unblocked && canUnblock ? (
      <button onClick={() => handleUnblock(b.id)} className="text-green-600 hover:text-green-800 text-sm">Remover Bloqueio</button>
    ) : null },
  ]

  if (error) return <ConnectionError message={error} onRetry={fetchData} />

  return (
    <>
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-gray-900 dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">Bloqueios</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{total} registo(s)</p>
        </div>
        {canCreate && (
          <button onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
            <Icon name="plus" className="text-xl" />Novo Bloqueio
          </button>
        )}
      </div>

      <Card>
        {loading ? (
          <div className="animate-pulse p-6 space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-10 bg-gray-200 dark:bg-gray-700 rounded" />)}</div>
        ) : data.length === 0 ? (
          <EmptyState icon="lock" title="Nenhum bloqueio encontrado" />
        ) : (
          <Table columns={columns} data={data} keyExtractor={(b) => b.id} />
        )}
      </Card>
      <Pagination page={page} limit={20} total={total} onPageChange={setPage} />

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Criar Bloqueio">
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
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Motivo</label>
            <textarea required value={createForm.reason} onChange={(e) => setCreateForm({ ...createForm, reason: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" rows={3} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Autoridade</label>
            <input value={createForm.authority} onChange={(e) => setCreateForm({ ...createForm, authority: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Documento</label>
            <input value={createForm.document} onChange={(e) => setCreateForm({ ...createForm, document: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg">Criar</button>
          </div>
        </form>
      </Modal>
    </>
  )
}
