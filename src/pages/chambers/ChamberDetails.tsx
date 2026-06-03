import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getChamberById, updateChamber, updateChamberPosition } from '../../services/chamber.service'
import { getBodies } from '../../services/body.service'
import type { Chamber, Body } from '../../types'
import { useAuthStore } from '../../store/authStore'
import { Card } from '../../components/common/Card'
import { Modal } from '../../components/common/Modal'
import { ConnectionError } from '../../components/common/ConnectionError'
import { StatusBadge } from '../../components/common/StatusBadge'
import { Icon } from '../../components/common/Icon'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import toast from 'react-hot-toast'
import { isReservedSegment, RESERVED_CHAMBER_IDS } from '../../utils/routePaths'

export function ChamberDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const isAdmin = user?.role === 'admin'

  const [chamber, setChamber] = useState<Chamber | null>(null)
  const [bodies, setBodies] = useState<Body[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedPos, setSelectedPos] = useState<{ code: string; status: string } | null>(null)
  const [showAllocate, setShowAllocate] = useState(false)
  const [allocBodyId, setAllocBodyId] = useState('')
  const [tab, setTab] = useState<'positions' | 'chart' | 'maintenance'>('positions')

  const fetchData = () => {
    if (!id) return; setLoading(true); setError(null)
    Promise.all([getChamberById(id), getBodies({ status: 'em_camara', limit: 200 })])
      .then(([ch, bd]) => { setChamber(ch); setBodies(bd.data) })
      .catch((err) => setError(err.response?.data?.error || 'Erro de ligação'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (isReservedSegment(id, RESERVED_CHAMBER_IDS)) {
      navigate('/chambers', { replace: true })
      return
    }
    fetchData()
  }, [id])

  const handleAllocate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chamber || !selectedPos) return
    try {
      await updateChamberPosition(chamber.id, selectedPos.code, allocBodyId || undefined)
      toast.success('Corpo alocado'); setShowAllocate(false); setSelectedPos(null); setAllocBodyId(''); fetchData()
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erro ao alocar') }
  }

  const handleFree = async () => {
    if (!chamber || !selectedPos) return
    try { await updateChamberPosition(chamber.id, selectedPos.code); toast.success('Posição liberada'); setSelectedPos(null); fetchData() }
    catch (err: any) { toast.error(err.response?.data?.error || 'Erro ao liberar') }
  }

  if (error) return <ConnectionError message={error} onRetry={fetchData} />
  if (loading || !chamber) return <div className="animate-pulse space-y-6"><div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-64" /><div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl" /></div>

  const used = chamber.positions?.filter((p) => p.status === 'ocupado').length || 0
  const free = chamber.positions?.filter((p) => p.status === 'livre').length || 0

  const occHist = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (29 - i))
    return { date: d.toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit' }), ocupadas: Math.round(used * (0.5 + Math.random() * 0.5)) }
  })

  return (
    <>
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div>
          <button onClick={() => navigate('/chambers')} className="text-sm text-gray-500 hover:text-primary mb-2 flex items-center gap-1">
            <Icon name="arrowLeft" className="text-base" />Voltar
          </button>
          <h1 className="text-gray-900 dark:text-white text-2xl font-bold">{chamber.name || chamber.code}</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm flex items-center gap-2 mt-1">
            {chamber.code} · <StatusBadge status={chamber.status} />
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><div className="p-4"><p className="text-gray-500 text-sm">Capacidade</p><p className="text-2xl font-bold mt-1">{chamber.capacity}</p></div></Card>
        <Card><div className="p-4"><p className="text-gray-500 text-sm">Ocupadas</p><p className="text-2xl font-bold mt-1 text-red-600">{used}</p></div></Card>
        <Card><div className="p-4"><p className="text-gray-500 text-sm">Livres</p><p className="text-2xl font-bold mt-1 text-green-600">{free}</p></div></Card>
        <Card><div className="p-4"><p className="text-gray-500 text-sm">Temperatura</p><p className="text-2xl font-bold mt-1">{chamber.temperature ?? '-'}°C</p></div></Card>
      </div>

      <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
        <div className="flex gap-6">
          {[{ key: 'positions' as const, label: 'Posições' }, { key: 'chart' as const, label: 'Ocupação (30 dias)' }, { key: 'maintenance' as const, label: 'Manutenções' }].map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors ${tab === t.key ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'positions' && (
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">Posições</h2>
            <div className="grid grid-cols-5 gap-2">
              {chamber.positions?.map((pos) => (
                <button key={pos.code} onClick={() => setSelectedPos(pos)}
                  className={`aspect-square rounded-xl flex flex-col items-center justify-center text-sm font-mono font-medium border-2 transition-all hover:scale-105 ${
                    pos.status === 'livre' ? 'bg-green-50 border-green-300 text-green-700'
                    : pos.status === 'ocupado' ? 'bg-red-50 border-red-300 text-red-700'
                    : 'bg-orange-50 border-orange-300 text-orange-700'
                  }`}>
                  <span>{pos.code}</span>
                  <span className="text-[10px] mt-0.5 opacity-70">{pos.status === 'livre' ? 'Livre' : pos.status === 'ocupado' ? 'Ocupado' : 'Reservado'}</span>
                </button>
              ))}
            </div>
          </div>
        </Card>
      )}

      {tab === 'chart' && (
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">Ocupação nos Últimos 30 Dias</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={occHist}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 10 }} allowDecimals={false} domain={[0, chamber.capacity]} />
                <Tooltip />
                <Bar dataKey="ocupadas" fill="#1269e2" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {tab === 'maintenance' && (
        <Card>
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Histórico de Manutenções</h2>
              {isAdmin && <button className="px-3 py-1.5 bg-primary text-white rounded-lg text-sm hover:bg-primary/90">Registar Manutenção</button>}
            </div>
            <div className="text-center py-12 text-gray-400">
              <Icon name="wrench" className="text-4xl mb-2" />
              <p>Nenhuma manutenção registada</p>
              <p className="text-sm mt-1">Utilize o botão "Registar Manutenção" para adicionar</p>
            </div>
          </div>
        </Card>
      )}

      <Modal open={!!selectedPos && !showAllocate} onClose={() => setSelectedPos(null)} title={`Posição ${selectedPos?.code}`} size="sm">
        {selectedPos && (
          <div className="space-y-4">
            <div className={`p-4 rounded-lg text-center text-lg font-bold ${selectedPos.status === 'livre' ? 'bg-green-50 text-green-700' : selectedPos.status === 'ocupado' ? 'bg-red-50 text-red-700' : 'bg-orange-50 text-orange-700'}`}>
              {selectedPos.status === 'livre' ? 'Livre' : selectedPos.status === 'ocupado' ? 'Ocupado' : 'Reservado'}
            </div>
            <div className="flex gap-2">
              {selectedPos.status === 'livre' && isAdmin && (
                <button onClick={() => setShowAllocate(true)} className="flex-1 px-4 py-2 bg-primary text-white rounded-lg text-sm">Alocar Corpo</button>
              )}
              {selectedPos.status === 'ocupado' && isAdmin && (
                <button onClick={handleFree} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg text-sm">Liberar Posição</button>
              )}
              <button onClick={() => setSelectedPos(null)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm">Fechar</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={showAllocate} onClose={() => setShowAllocate(false)} title="Alocar Corpo">
        <form onSubmit={handleAllocate} className="space-y-4">
          <div><label className="block text-sm font-medium mb-1">Posição</label><p className="text-base font-semibold">{selectedPos?.code}</p></div>
          <div><label className="block text-sm font-medium mb-1">Corpo</label>
            <select required value={allocBodyId} onChange={(e) => setAllocBodyId(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
              <option value="">Selecione...</option>
              {bodies.filter((b) => !chamber.positions?.some((p) => p.bodyId === b.id && p.status === 'ocupado')).map((b) => (
                <option key={b.id} value={b.id}>{b.code} - {b.identification?.name || 'Não identificado'}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowAllocate(false)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg">Alocar</button>
          </div>
        </form>
      </Modal>
    </>
  )
}
