import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getAutopsies, createAutopsy, addAutopsyReport, addAutopsyAddendum } from '../../services/autopsy.service'
import { getBodies } from '../../services/body.service'
import type { Autopsy, Body } from '../../types'
import { Card } from '../../components/common/Card'
import { Table, type Column } from '../../components/common/Table'
import { Pagination } from '../../components/common/Pagination'
import { Modal } from '../../components/common/Modal'
import { EmptyState } from '../../components/common/EmptyState'
import { StatusBadge } from '../../components/common/StatusBadge'
import { ConnectionError } from '../../components/common/ConnectionError'
import { Icon } from '../../components/common/Icon'
import { useAuthStore } from '../../store/authStore'
import { formatDate, formatDateTime } from '../../utils/formatters'
import toast from 'react-hot-toast'

export function AutopsiesList() {
  const [searchParams] = useSearchParams()
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<Autopsy[]>([])
  const [bodies, setBodies] = useState<Body[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [showReport, setShowReport] = useState<string | null>(null)
  const [showAddendum, setShowAddendum] = useState<string | null>(null)
  const [createForm, setCreateForm] = useState({ bodyId: '', scheduledDate: '' })
  const [reportForm, setReportForm] = useState({ findings: '', causeOfDeath: '', observations: '' })
  const [addendumContent, setAddendumContent] = useState('')

  const fetchData = () => {
    setLoading(true)
    setError(null)
    Promise.all([
      getAutopsies({ page, limit: 20 }),
      getBodies({ limit: 200 }),
    ])
      .then(([a, b]) => { setData(a.data); setTotal(a.total); setBodies(b.data) })
      .catch((err) => setError(err.response?.data?.error || 'Erro de ligação ao servidor'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (searchParams.get('acao') === 'agendar') setShowCreate(true)
  }, [searchParams])

  useEffect(() => { fetchData() }, [page])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createAutopsy({ bodyId: createForm.bodyId, scheduledDate: createForm.scheduledDate || undefined })
      setShowCreate(false)
      setCreateForm({ bodyId: '', scheduledDate: '' })
      toast.success('Autópsia agendada')
      fetchData()
    } catch (err: any) { toast.error(err.response?.data?.message || err.response?.data?.error || 'Erro') }
  }

  const handleSaveReport = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!showReport) return
    try {
      await addAutopsyReport(showReport, reportForm)
      setShowReport(null)
      setReportForm({ findings: '', causeOfDeath: '', observations: '' })
      toast.success('Relatório salvo')
      fetchData()
    } catch (err: any) { toast.error(err.response?.data?.message || err.response?.data?.error || 'Erro') }
  }

  const handleAddAddendum = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!showAddendum) return
    try {
      await addAutopsyAddendum(showAddendum, { content: addendumContent })
      setShowAddendum(null)
      setAddendumContent('')
      toast.success('Adenda adicionada')
      fetchData()
    } catch (err: any) { toast.error(err.response?.data?.message || err.response?.data?.error || 'Erro') }
  }

  const columns: Column<Autopsy>[] = [
    { key: 'id', header: 'ID', render: (a) => <span className="font-mono text-xs">{a.id.slice(-8)}</span> },
    { key: 'bodyId', header: 'Corpo', render: (a) => {
      const bodyId = a.bodyId
      const body = bodies.find((b) => b.id === bodyId)
      return body?.code || bodyId?.slice(-8) || '-'
    }},
    { key: 'status', header: 'Estado', render: (a) => <StatusBadge status={a.status} /> },
    { key: 'scheduledDate', header: 'Agendada', render: (a) => formatDate(a.scheduledDate) },
    { key: 'performedDate', header: 'Realizada', render: (a) => formatDate(a.performedDate) },
    { key: 'actions', header: 'Ações', render: (a) => (
      <div className="flex gap-2">
        {a.status !== 'concluida' && user?.role === 'medico' && (
          <button onClick={() => { setShowReport(a.id); setReportForm({ findings: a.report?.findings || '', causeOfDeath: a.report?.causeOfDeath || '', observations: a.report?.observations || '' }) }}
            className="text-primary hover:text-primary/80 text-sm">{a.report ? 'Editar' : 'Relatório'}</button>
        )}
        {a.status === 'concluida' && (
          <button onClick={() => { setShowAddendum(a.id) }} className="text-primary hover:text-primary/80 text-sm">Adenda</button>
        )}
      </div>
    )},
  ]

  const scheduledBodyIds = new Set(data.map((a) => a.bodyId).filter(Boolean))
  const availableBodies = bodies.filter(
    (b) => b.status !== 'liberado' && b.status !== 'saiu' && !scheduledBodyIds.has(b.id),
  )

  const canCreate = user?.role === 'admin' || user?.role === 'medico'

  if (error) return <ConnectionError message={error} onRetry={fetchData} />

  return (
    <>
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-gray-900 dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">Autópsias</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{total} registo(s)</p>
        </div>
        {canCreate && (
          <button onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
            <Icon name="add" className="text-xl" />Agendar
          </button>
        )}
      </div>

      <Card>
        {loading ? (
          <div className="animate-pulse p-6 space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-10 bg-gray-200 dark:bg-gray-700 rounded" />)}</div>
        ) : data.length === 0 ? (
          <EmptyState icon="science" title="Nenhuma autópsia encontrada" />
        ) : (
          <Table columns={columns} data={data} keyExtractor={(a) => a.id} />
        )}
      </Card>
      <Pagination page={page} limit={20} total={total} onPageChange={setPage} />

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Agendar Autópsia">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Corpo</label>
            <select required value={createForm.bodyId} onChange={(e) => setCreateForm({ ...createForm, bodyId: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2">
              <option value="">Selecione</option>
              {availableBodies.map((b) => (
                <option key={b.id} value={b.id}>{b.code} - {b.identification?.name || 'Não identificado'}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Data Agendada</label>
            <input type="datetime-local" value={createForm.scheduledDate} onChange={(e) => setCreateForm({ ...createForm, scheduledDate: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg">Agendar</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!showReport} onClose={() => setShowReport(null)} title="Relatório de Autópsia" size="lg">
        <form onSubmit={handleSaveReport} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Causa da Morte</label>
            <input value={reportForm.causeOfDeath} onChange={(e) => setReportForm({ ...reportForm, causeOfDeath: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Constatos</label>
            <textarea rows={4} value={reportForm.findings} onChange={(e) => setReportForm({ ...reportForm, findings: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Observações</label>
            <textarea rows={3} value={reportForm.observations} onChange={(e) => setReportForm({ ...reportForm, observations: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowReport(null)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg">Salvar</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!showAddendum} onClose={() => setShowAddendum(null)} title="Adicionar Adenda">
        <form onSubmit={handleAddAddendum} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Conteúdo</label>
            <textarea rows={4} required value={addendumContent} onChange={(e) => setAddendumContent(e.target.value)}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowAddendum(null)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg">Adicionar</button>
          </div>
        </form>
      </Modal>
    </>
  )
}
