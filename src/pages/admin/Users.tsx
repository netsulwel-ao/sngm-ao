import { useState, useEffect } from 'react'
import { getUsers, createUser, updateUser, toggleUserStatus, resetPassword, deleteUser } from '../../services/user.service'
import type { User } from '../../types'
import { Card } from '../../components/common/Card'
import { Table, type Column } from '../../components/common/Table'
import { Pagination } from '../../components/common/Pagination'
import { Modal } from '../../components/common/Modal'
import { EmptyState } from '../../components/common/EmptyState'
import { StatusBadge } from '../../components/common/StatusBadge'
import { ConnectionError } from '../../components/common/ConnectionError'
import { ROLE_LABELS } from '../../utils/constants'
import { formatDate } from '../../utils/formatters'
import toast from 'react-hot-toast'
import { Icon } from '../../components/common/Icon'

export function Users() {
  const [data, setData] = useState<User[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ username: '', password: '', fullName: '', email: '', role: 'admin' as string })
  const [filterRole, setFilterRole] = useState('')
  const [filterActive, setFilterActive] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [showPass, setShowPass] = useState<{ username: string; password: string } | null>(null)

  const fetchData = () => {
    setLoading(true)
    setError(null)
    const params: { page: number; limit: number; role?: string; active?: boolean } = { page, limit: 20 }
    if (filterRole) params.role = filterRole
    if (filterActive) params.active = filterActive === 'true'
    getUsers(params)
      .then((res) => { setData(res.data); setTotal(res.total) })
      .catch((err) => setError(err.response?.data?.message || err.response?.data?.error || 'Erro de ligação ao servidor'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [page, filterRole, filterActive])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editId) {
        const payload: any = { fullName: form.fullName, email: form.email, role: form.role }
        if (form.password) payload.password = form.password
        await updateUser(editId, payload)
        toast.success('Utilizador atualizado')
      } else {
        await createUser(form as any)
        toast.success('Utilizador criado')
      }
      setShowCreate(false)
      setEditId(null)
      setForm({ username: '', password: '', fullName: '', email: '', role: 'admin' })
      fetchData()
    } catch (err: any) { toast.error(err.response?.data?.message || err.response?.data?.error || 'Erro') }
  }

  const handleToggle = async (id: string, active: boolean) => {
    try { await toggleUserStatus(id, active); toast.success('Estado alterado'); fetchData() }
    catch (err: any) { toast.error(err.response?.data?.message || err.response?.data?.error || 'Erro') }
  }

  const handleResetPassword = async (id: string, username: string) => {
    try {
      const res = await resetPassword(id)
      setShowPass({ username, password: res.tempPassword })
    } catch (err: any) { toast.error(err.response?.data?.message || err.response?.data?.error || 'Erro') }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteUser(id)
      toast.success('Utilizador removido')
      setDeleteConfirm(null)
      fetchData()
    } catch (err: any) { toast.error(err.response?.data?.message || err.response?.data?.error || 'Erro') }
  }

  const openEdit = (u: User) => {
    setForm({ username: u.username ?? u.email, password: '', fullName: u.fullName ?? u.nome, email: u.email || '', role: u.role ?? u.perfil })
    setEditId(u.id)
    setShowCreate(true)
  }

  const stats = [
    { icon: 'group', label: 'Total', value: total, color: 'text-blue-500' },
    { icon: 'check_circle', label: 'Ativos', value: data.filter((u) => u.active).length, color: 'text-green-500' },
    { icon: 'cancel', label: 'Inativos', value: data.filter((u) => !u.active).length, color: 'text-red-500' },
  ]

  const columns: Column<User>[] = [
    { key: 'username', header: 'Username', render: (u) => <span className="font-mono font-medium text-gray-900 dark:text-white">{u.username}</span> },
    { key: 'fullName', header: 'Nome' },
    { key: 'email', header: 'Email', render: (u) => u.email || '-' },
    { key: 'role', header: 'Função', render: (u) => {
      const colors: Record<string, string> = { admin: 'bg-red-100 text-red-800', medico: 'bg-blue-100 text-blue-800', tecnico: 'bg-amber-100 text-amber-800', recepcionista: 'bg-green-100 text-green-800', financeiro: 'bg-purple-100 text-purple-800', funeraria: 'bg-gray-100 text-gray-800', policia: 'bg-indigo-100 text-indigo-800', administrativo: 'bg-cyan-100 text-cyan-800' }
      return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[u.role ?? ''] || 'bg-gray-100 text-gray-800'}`}>{u.role ? ROLE_LABELS[u.role] : u.perfil}</span>
    }},
    { key: 'active', header: 'Estado', render: (u) => <StatusBadge status={u.active ? 'ativa' : 'inativa'} /> },
    { key: 'lastLogin', header: 'Último Login', render: (u) => u.lastLogin ? formatDate(u.lastLogin) : '-' },
    { key: 'actions', header: 'Ações', render: (u) => (
      <div className="flex gap-2">
        <button onClick={() => openEdit(u)} className="text-primary hover:text-primary/80 text-sm">Editar</button>
        <button onClick={() => handleResetPassword(u.id, u.username ?? u.email)} className="text-amber-600 hover:text-amber-700 text-sm whitespace-nowrap">Redefinir Senha</button>
        <button onClick={() => handleToggle(u.id, !!u.active)} className={`text-sm ${u.active ? 'text-red-600' : 'text-green-600'}`}>
          {u.active ? 'Desativar' : 'Ativar'}
        </button>
        <button onClick={() => setDeleteConfirm(u.id)} className="text-red-600 hover:text-red-700 text-sm">Excluir</button>
      </div>
    )},
  ]

  if (error) return <ConnectionError message={error} onRetry={fetchData} />

  return (
    <>
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-gray-900 dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">Utilizadores</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Gestão de utilizadores da morgue</p>
        </div>
        <button onClick={() => { setEditId(null); setForm({ username: '', password: '', fullName: '', email: '', role: 'admin' }); setShowCreate(true) }}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
          <Icon name="add" className="text-xl" />Novo Utilizador
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4 my-6">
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
        <select value={filterRole} onChange={(e) => { setFilterRole(e.target.value); setPage(1) }}
          className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800">
          <option value="">Todos os cargos</option>
          {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={filterActive} onChange={(e) => { setFilterActive(e.target.value); setPage(1) }}
          className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800">
          <option value="">Todos os estados</option>
          <option value="true">Ativos</option>
          <option value="false">Inativos</option>
        </select>
      </div>

      <Card>
        {loading ? (
          <div className="animate-pulse p-6 space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-10 bg-gray-200 dark:bg-gray-700 rounded" />)}</div>
        ) : data.length === 0 ? (
          <EmptyState icon="group" title="Nenhum utilizador encontrado" />
        ) : (
          <Table columns={columns} data={data} keyExtractor={(u) => u.id} />
        )}
      </Card>
      <Pagination page={page} limit={20} total={total} onPageChange={setPage} />

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title={editId ? 'Editar Utilizador' : 'Criar Utilizador'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Username</label>
            <input required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} disabled={!!editId}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 disabled:bg-gray-100 dark:disabled:bg-gray-700" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">{editId ? 'Nova Password (deixar vazio para manter)' : 'Password'}</label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!editId}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Nome Completo</label>
            <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Função</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2">
              {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg">{editId ? 'Atualizar' : 'Criar'}</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Confirmar Exclusão">
        <p className="text-gray-600 dark:text-gray-300 mb-6">Tem certeza que deseja excluir este utilizador? Esta ação não pode ser desfeita.</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg">Cancelar</button>
          <button onClick={() => deleteConfirm && handleDelete(deleteConfirm)} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">Excluir</button>
        </div>
      </Modal>

      <Modal open={!!showPass} onClose={() => setShowPass(null)} title="Senha Redefinida">
        <p className="text-gray-600 dark:text-gray-300 mb-2">A senha do utilizador <strong>{showPass?.username}</strong> foi redefinida.</p>
        <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg mb-4">
          <p className="text-sm text-gray-500">Nova senha temporária:</p>
          <p className="text-lg font-mono font-bold text-primary">{showPass?.password}</p>
        </div>
        <p className="text-xs text-gray-400">O utilizador deve alterar a senha no próximo login.</p>
        <div className="flex justify-end mt-4">
          <button onClick={() => setShowPass(null)} className="px-4 py-2 text-sm bg-primary text-white rounded-lg">Fechar</button>
        </div>
      </Modal>
    </>
  )
}
