import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { createBlock } from '../../services/block.service'
import { getBodies } from '../../services/body.service'
import type { Body } from '../../types'
import { Card } from '../../components/common/Card'
import { EmptyState } from '../../components/common/EmptyState'
import { ConnectionError } from '../../components/common/ConnectionError'
import { useAuthStore } from '../../store/authStore'
import { Icon } from '../../components/common/Icon'
import toast from 'react-hot-toast'

export function BlockCreate() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const preSelectedBody = searchParams.get('bodyId')
  const user = useAuthStore((s) => s.user)

  const [bodies, setBodies] = useState<Body[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({
    bodyId: preSelectedBody || '',
    reason: '',
    otherReason: '',
    authority: '',
    document: '',
  })

  useEffect(() => {
    getBodies({ limit: 200 })
      .then((res) => setBodies(res.data))
      .catch(() => setError('Erro ao carregar corpos'))
      .finally(() => setLoading(false))
  }, [])

  const filteredBodies = bodies.filter((b) => {
    const q = search.toLowerCase()
    return b.status !== 'saiu' && (
      b.code.toLowerCase().includes(q) ||
      (b.identification?.name && b.identification.name.toLowerCase().includes(q))
    )
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.bodyId || !form.reason) return
    setSaving(true)
    try {
      const reason = form.reason === 'Outro' ? form.otherReason : form.reason
      await createBlock({
        bodyId: form.bodyId,
        reason,
        authority: form.authority || undefined,
        document: form.document || undefined,
  })
      toast.success('Bloqueio criado com sucesso')
      navigate('/blocks')
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erro ao criar bloqueio')
    } finally {
      setSaving(false)
    }
  }

  const canAccess = user?.perfil === 'Administrador Nacional' || user?.role === 'admin' || user?.role === 'policia'
  if (!canAccess) {
    return <EmptyState icon="lock" title="Acesso restrito" description="Apenas administradores e polícia podem criar bloqueios." />
  }

  if (error) return <ConnectionError message={error} onRetry={() => {}} />

  return (
    <>
      <div className="mb-6">
        <div className="flex items-center gap-2 text-sm text-on-surface-variant mb-2">
          <Link to="/" className="hover:text-primary">Dashboard</Link>
          <Icon name="chevronRight" className="text-sm" />
          <Link to="/blocks" className="hover:text-primary">Bloqueios</Link>
          <Icon name="chevronRight" className="text-sm" />
          <span className="text-on-surface">Novo Bloqueio</span>
        </div>
        <div className="flex justify-between items-center">
          <h1 className="text-on-surface text-4xl font-black leading-tight tracking-[-0.033em]">Criar Bloqueio</h1>
          <button onClick={() => navigate('/blocks')}
            className="px-4 py-2 text-sm border border-outline-variant rounded-lg hover:bg-surface-container-low">
            Cancelar
          </button>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-2">Selecionar Corpo</label>
            <input placeholder="Pesquisar por código ou nome..." value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm focus:ring-primary/50 focus:border-primary/50 mb-2" />
            <div className="max-h-40 overflow-y-auto border border-outline-variant rounded-lg divide-y">
              {loading ? (
                <p className="p-3 text-sm text-on-surface-variant">A carregar...</p>
              ) : filteredBodies.length === 0 ? (
                <p className="p-3 text-sm text-on-surface-variant">Nenhum corpo encontrado</p>
              ) : (
                filteredBodies.map((b) => (
                  <label key={b.id} className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-surface-container-low ${form.bodyId === b.id ? 'bg-primary/5' : ''}`}>
                    <input type="radio" name="bodyId" value={b.id} checked={form.bodyId === b.id}
                      onChange={() => setForm({ ...form, bodyId: b.id })}
                      className="text-primary focus:ring-primary" />
                    <div>
                      <p className="text-sm font-medium text-on-surface">{b.code}</p>
                      <p className="text-xs text-on-surface-variant">{b.identification?.name || 'Não identificado'}</p>
                    </div>
                  </label>
                ))
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-2">Motivo</label>
            <select required value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm">
              <option value="">Selecione o motivo</option>
              <option>Investigação Criminal</option>
              <option>Morte Suspeita</option>
              <option>Homicídio</option>
              <option>Outro</option>
            </select>
            {form.reason === 'Outro' && (
              <input value={form.otherReason} onChange={(e) => setForm({ ...form, otherReason: e.target.value })}
                placeholder="Descreva o motivo..."
                required
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm mt-2 focus:ring-primary/50 focus:border-primary/50" />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-2">Autoridade Responsável</label>
            <input value={form.authority} onChange={(e) => setForm({ ...form, authority: e.target.value })}
              placeholder="Ex: Delegacia de Polícia Civil"
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm focus:ring-primary/50 focus:border-primary/50" />
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-2">Número do Documento/Processo</label>
            <input value={form.document} onChange={(e) => setForm({ ...form, document: e.target.value })}
              placeholder="Ex: IP 123/2024"
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm focus:ring-primary/50 focus:border-primary/50" />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant">
            <button type="button" onClick={() => navigate('/blocks')}
              className="px-6 py-2.5 text-sm border border-outline-variant rounded-lg hover:bg-surface-container-low">
              Cancelar
            </button>
            <button type="submit" disabled={!form.bodyId || !form.reason || saving}
              className="px-6 py-2.5 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50">
              {saving ? 'A criar...' : 'Criar Bloqueio'}
            </button>
          </div>
        </form>
      </Card>
    </>
  )
}

