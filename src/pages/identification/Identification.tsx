import { useState, useEffect } from 'react'
import { getBodies, updateBody } from '../../services/body.service'
import type { Body } from '../../types'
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

export function Identification() {
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<Body[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', age: '', gender: '', document: '' })
  const [filters, setFilters] = useState({ origin: '', dateFrom: '', dateTo: '', gender: '', status: 'entrada' })

  const fetchData = () => {
    setLoading(true)
    setError(null)
    const params: any = { page, limit: 20 }
    if (filters.status) params.status = filters.status
    if (filters.origin) params.origin = filters.origin
    if (filters.dateFrom) params.dateFrom = filters.dateFrom
    if (filters.dateTo) params.dateTo = filters.dateTo
    getBodies(params)
      .then((res) => { setData(res.data); setTotal(res.total) })
      .catch((err) => setError(err.response?.data?.error || 'Erro de ligação ao servidor'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [page, filters])

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editId) return
    try {
      await updateBody(editId, {
        identification: {
          identified: true,
          name: form.name || undefined,
          age: form.age ? Number(form.age) : undefined,
          gender: form.gender || undefined,
          document: form.document || undefined,
        },
      })
      setEditId(null)
      setForm({ name: '', age: '', gender: '', document: '' })
      toast.success('Identificação atualizada')
      fetchData()
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erro') }
  }

  const handleQuickIdentify = async (id: string, name: string) => {
    try {
      await updateBody(id, { identification: { identified: true, name } })
      toast.success('Identificação rápida concluída')
      fetchData()
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erro') }
  }

  const openEdit = (b: Body) => {
    setForm({
      name: b.identification?.name || '',
      age: b.identification?.age?.toString() || '',
      gender: b.identification?.gender || '',
      document: b.identification?.document || '',
    })
    setEditId(b.id)
  }

  const canEdit = user?.role === 'admin' || user?.role === 'recepcionista' || user?.role === 'tecnico'

  const daysInMorgue = (b: Body) => Math.floor((Date.now() - new Date(b.entryDate || b.createdAt).getTime()) / (1000 * 60 * 60 * 24))

  const columns: Column<Body>[] = [
    { key: 'code', header: 'Código', render: (b) => <span className="font-mono font-medium">{b.code}</span> },
    {
      key: 'identification', header: 'Nome', render: (b) => {
        const name = b.identification?.name
        const iconName = name ? 'checkCircle' : 'hourglass'
        const iconColor = name ? 'text-green-500' : 'text-amber-500'
        return (
          <span className="inline-flex items-center gap-1.5">
            <Icon name={iconName} className={`text-base ${iconColor}`} />
            {name || <span className="text-gray-400 italic">Não identificado</span>}
          </span>
        )
      },
    },
    { key: 'gender', header: 'Sexo', render: (b) => b.identification?.gender || '-' },
    { key: 'origin', header: 'Origem', render: (b) => b.origin || '-' },
    { key: 'entryDate', header: 'Data Entrada', render: (b) => formatDate(b.entryDate) },
    {
      key: 'permanencia', header: 'Permanência', render: (b) => {
        const d = daysInMorgue(b)
        const color = d > 14 ? 'text-red-600 font-semibold' : d > 7 ? 'text-amber-600' : 'text-gray-600'
        return <span className={color}>{d} dias</span>
      },
    },
    { key: 'document', header: 'Documento', render: (b) => b.identification?.document || '-' },
    {
      key: 'actions', header: 'Ações', render: (b) => {
        if (!canEdit) return null
        if (b.identification?.name) {
          return <button onClick={() => openEdit(b)} className="text-primary hover:text-primary/80 text-sm">Editar</button>
        }
        return (
          <div className="flex gap-2">
            <button onClick={() => openEdit(b)} className="text-primary hover:text-primary/80 text-sm">Identificar</button>
            <button onClick={() => {
              const name = prompt('Nome do identificado:')
              if (name?.trim()) handleQuickIdentify(b.id, name.trim())
            }} className="text-green-600 hover:text-green-700 text-sm whitespace-nowrap">Ident. Rápida</button>
          </div>
        )
      },
    },
  ]

  const stats = [
    { icon: 'userX', label: 'Não identificados', value: data.filter((b) => !b.identification?.name).length, color: 'text-red-500' },
    { icon: 'calendar', label: 'Entradas (mês)', value: total, color: 'text-blue-500' },
    { icon: 'checkCircle', label: 'Identificados', value: data.filter((b) => b.identification?.name).length, color: 'text-green-500' },
    { icon: 'triangleAlert', label: '+7 dias sem ID', value: data.filter((b) => !b.identification?.name && daysInMorgue(b) > 7).length, color: 'text-amber-500' },
  ]

  if (error) return <ConnectionError message={error} onRetry={fetchData} />

  return (
    <>
      <h1 className="text-gray-900 dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">Gestão de Identificação</h1>
      <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 mb-6">Corpos pendentes de identificação</p>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {stats.map((s) => (
          <Card key={s.label}>
            <div className="p-4 flex items-center gap-3">
              <Icon name={s.icon} className={`text-3xl ${s.color}`} />
              <div>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <select value={filters.gender} onChange={(e) => { setFilters({ ...filters, gender: e.target.value }); setPage(1) }}
          className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800">
          <option value="">Todos os sexos</option>
          <option>Masculino</option>
          <option>Feminino</option>
          <option>Indeterminado</option>
        </select>
        <input type="date" value={filters.dateFrom} onChange={(e) => { setFilters({ ...filters, dateFrom: e.target.value }); setPage(1) }}
          className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800" placeholder="Data início" />
        <input type="date" value={filters.dateTo} onChange={(e) => { setFilters({ ...filters, dateTo: e.target.value }); setPage(1) }}
          className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800" placeholder="Data fim" />
        <input value={filters.origin} onChange={(e) => { setFilters({ ...filters, origin: e.target.value }); setPage(1) }}
          className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800 w-48" placeholder="Filtrar por origem..." />
        {(filters.origin || filters.dateFrom || filters.dateTo || filters.gender) && (
          <button onClick={() => { setFilters({ origin: '', dateFrom: '', dateTo: '', gender: '', status: 'entrada' }); setPage(1) }}
            className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700">Limpar</button>
        )}
      </div>

      <Card>
        {loading ? (
          <div className="animate-pulse p-6 space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-10 bg-gray-200 dark:bg-gray-700 rounded" />)}</div>
        ) : data.length === 0 ? (
          <EmptyState icon="badge" title="Nenhum corpo pendente de identificação" />
        ) : (
          <Table columns={columns} data={data} keyExtractor={(b) => b.id} />
        )}
      </Card>
      <Pagination page={page} limit={20} total={total} onPageChange={setPage} />

      <Modal open={!!editId} onClose={() => setEditId(null)} title="Atualizar Identificação">
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Nome Completo</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Idade</label>
              <input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Sexo</label>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2">
                <option value="">Selecione</option>
                <option>Masculino</option>
                <option>Feminino</option>
                <option>Indeterminado</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Documento</label>
            <input value={form.document} onChange={(e) => setForm({ ...form, document: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEditId(null)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg">Atualizar</button>
          </div>
        </form>
      </Modal>
    </>
  )
}
