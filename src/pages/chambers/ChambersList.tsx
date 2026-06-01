import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getChambers, createChamber, getNextCode } from '../../services/chamber.service'
import type { Chamber } from '../../types'
import { useAuthStore } from '../../store/authStore'
import { Card } from '../../components/common/Card'
import { ConnectionError } from '../../components/common/ConnectionError'
import { StatusBadge } from '../../components/common/StatusBadge'
import { Modal } from '../../components/common/Modal'
import { Icon } from '../../components/common/Icon'
import toast from 'react-hot-toast'

export function ChambersList() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const canCreate = user?.role === 'admin'
  const [chambers, setChambers] = useState<Chamber[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [nextCode, setNextCode] = useState('')
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', capacity: 5, temperature: '' })

  const fetchData = () => {
    setLoading(true); setError(null)
    getChambers({ limit: 100 })
      .then((res) => { if (Array.isArray(res)) setChambers(res); else setError('Resposta inválida') })
      .catch((err) => setError(err.response?.data?.error || 'Erro de ligação ao servidor'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const created = await createChamber({ name: form.name || undefined, capacity: form.capacity, temperature: form.temperature ? Number(form.temperature) : undefined })
      toast.success(`Câmara ${created.code} criada`)
      setShowCreate(false)
      setForm({ name: '', capacity: 5, temperature: '' })
      fetchData()
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erro ao criar') }
  }

  if (error) return <ConnectionError message={error} onRetry={fetchData} />
  if (loading) return <div className="animate-pulse grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{[1, 2, 3].map((i) => <div key={i} className="h-56 bg-gray-200 dark:bg-gray-700 rounded-xl" />)}</div>

  const data = chambers || []
  const totalPositions = data.reduce((a, c) => a + (c.positions?.length || 0), 0)
  const usedPositions = data.reduce((a, c) => a + (c.positions?.filter((p) => p.status === 'ocupado').length || 0), 0)

  return (
    <>
      <div className="flex flex-wrap justify-between items-start gap-3 mb-6">
        <div>
          <h1 className="text-gray-900 dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">Gestão de Câmaras</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{totalPositions} posições · {usedPositions} ocupadas ({totalPositions > 0 ? Math.round(usedPositions / totalPositions * 100) : 0}%)</p>
        </div>
        {canCreate && (
          <button onClick={async () => {
            try { const res = await getNextCode(); setNextCode(res.code) } catch { setNextCode('') }
            setShowCreate(true)
          }}
            className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors">
            <Icon name="plus" className="text-base" />Nova Câmara
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.length === 0 ? (
          <div className="col-span-full text-center py-16">
            <Icon name="snowflake" className="text-5xl text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-gray-500 dark:text-gray-400">Nenhuma câmara registada</p>
            <p className="text-sm text-gray-400 mt-1">Clique em "Nova Câmara" para adicionar</p>
          </div>
        ) : data.map((ch) => {
          const used = ch.positions?.filter((p) => p.status === 'ocupado').length || 0
          const occPct = ch.capacity > 0 ? Math.min(used / ch.capacity * 100, 100) : 0
          const barColor = occPct > 90 ? '#dc2626' : occPct > 70 ? '#ca8a04' : '#16a34a'
          return (
            <Card key={ch.id}>
              <div className="p-6 cursor-pointer" onClick={() => navigate(`/chambers/${ch.id}`)}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">{ch.name || ch.code}</h2>
                    <p className="text-sm text-gray-500">{ch.code}</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="text-right">
                      <StatusBadge status={ch.status} />
                      {ch.temperature != null && <p className="text-xs text-gray-400 mt-1">{ch.temperature}°C</p>}
                    </div>
                    <div className="relative">
                      <button onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === ch.id ? null : ch.id) }}
                        className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                        <Icon name="moreVertical" className="text-lg text-gray-500" />
                      </button>
                      {openMenuId === ch.id && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={(e) => { e.stopPropagation(); setOpenMenuId(null) }} />
                          <div className="absolute right-0 top-8 z-20 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 min-w-[160px]">
                            <button onClick={(e) => { e.stopPropagation(); navigate(`/chambers/${ch.id}`); setOpenMenuId(null) }}
                              className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
                              <Icon name="eye" className="text-base" />Ver Detalhes
                            </button>
                            {canCreate && (
                              <button onClick={(e) => { e.stopPropagation(); setOpenMenuId(null) }}
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
                                <Icon name="wrench" className="text-base" />Manutenção
                              </button>
                            )}
                            {canCreate && (
                              <button onClick={(e) => { e.stopPropagation(); setOpenMenuId(null) }}
                                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2">
                                <Icon name="ban" className="text-base" />Desativar
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${occPct}%`, backgroundColor: barColor }} />
                  </div>
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">{used}/{ch.capacity}</span>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {ch.positions?.map((pos) => (
                    <div key={pos.code}
                      className={`aspect-square rounded-lg flex items-center justify-center text-xs font-mono font-medium border-2 ${
                        pos.status === 'livre' ? 'bg-green-50 dark:bg-green-900/20 border-green-300 dark:border-green-700 text-green-700 dark:text-green-300'
                        : pos.status === 'ocupado' ? 'bg-red-50 dark:bg-red-900/20 border-red-300 dark:border-red-700 text-red-700 dark:text-red-300'
                        : 'bg-orange-50 dark:bg-orange-900/20 border-orange-300 dark:border-orange-700 text-orange-700 dark:text-orange-300'
                      }`}
                      title={`${pos.code}: ${pos.status}`}>
                      {pos.code}
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                  <span className="text-xs text-gray-400">Última manutenção: --</span>
                  <span className="text-xs text-gray-400">{ch.createdAt ? new Date(ch.createdAt).toLocaleDateString('pt-PT') : ''}</span>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nova Câmara">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Código (gerado automaticamente)</label>
            <div className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-100 dark:bg-gray-700 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-mono">
              <Icon name="tag" className="text-base" />
              {nextCode || 'A calcular...'}
            </div>
          </div>
          <div><label className="block text-sm font-medium mb-1">Nome</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: Câmara de Refrigeração 1" className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Capacidade (posições) *</label><input required type="number" min={1} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Temperatura (°C)</label><input type="number" step="0.1" value={form.temperature} onChange={(e) => setForm({ ...form, temperature: e.target.value })} placeholder="Ex: 4" className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm" /></div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90">Criar Câmara</button>
          </div>
        </form>
      </Modal>
    </>
  )
}
