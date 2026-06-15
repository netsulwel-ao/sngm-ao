import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getCamaraById, alocarGaveta, liberarGaveta, createGaveta } from '../../services/chamber.service'
import { getCadaveres } from '../../services/body.service'
import type { Camara, Gaveta, Cadaver } from '../../types'
import { useAuthStore } from '../../store/authStore'
import { Card } from '../../components/common/Card'
import { Modal } from '../../components/common/Modal'
import { ConnectionError } from '../../components/common/ConnectionError'
import { StatusBadge } from '../../components/common/StatusBadge'
import { Icon } from '../../components/common/Icon'
import toast from 'react-hot-toast'
import { isReservedSegment, RESERVED_CHAMBER_IDS } from '../../utils/routePaths'

export function ChamberDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const canManage = user?.perfil === 'Administrador Local' || user?.perfil === 'Administrador Nacional'

  const [camara, setCamara] = useState<Camara | null>(null)
  const [cadaveresLivres, setCadaveresLivres] = useState<Cadaver[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const [selectedGaveta, setSelectedGaveta] = useState<Gaveta | null>(null)
  const [showAllocate, setShowAllocate] = useState(false)
  const [allocCadaverId, setAllocCadaverId] = useState('')

  const [showAddGaveta, setShowAddGaveta] = useState(false)
  const [newGavetaNum, setNewGavetaNum] = useState('')

  const [tab, setTab] = useState<'gavetas' | 'info'>('gavetas')

  const fetchData = (signal?: { cancelled: boolean }) => {
    if (!id) return
    setLoading(true); setError(null)
    Promise.all([
      getCamaraById(id),
      getCadaveres({ limit: 200 }).then((res) => res.data.filter((c) => !c.gavetaId)),
    ])
      .then(([ch, cad]) => {
        if (signal?.cancelled) return
        setCamara(ch)
        setCadaveresLivres(cad)
      })
      .catch((err) => {
        if (signal?.cancelled) return
        if (err.response?.status === 429) {
          setTimeout(() => { if (!signal?.cancelled) fetchData(signal) }, 1000)
          return
        }
        setError(err.response?.data?.error || 'Erro de ligação')
      })
      .finally(() => { if (!signal?.cancelled) setLoading(false) })
  }

  useEffect(() => {
    if (isReservedSegment(id, RESERVED_CHAMBER_IDS)) {
      navigate('/chambers', { replace: true })
      return
    }
    const signal = { cancelled: false }
    fetchData(signal)
    return () => { signal.cancelled = true }
  }, [id])

  const handleAllocate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedGaveta || !allocCadaverId) return
    try {
      await alocarGaveta(selectedGaveta.id, allocCadaverId)
      toast.success('Corpo alocado com sucesso')
      setShowAllocate(false); setSelectedGaveta(null); setAllocCadaverId('')
      fetchData()
    } catch (err: any) { toast.error(err.response?.data?.error || err.response?.data?.message || 'Erro ao alocar') }
  }

  const handleFree = async () => {
    if (!selectedGaveta) return
    try {
      await liberarGaveta(selectedGaveta.id)
      toast.success('Gaveta libertada')
      setSelectedGaveta(null)
      fetchData()
    } catch (err: any) { toast.error(err.response?.data?.error || err.response?.data?.message || 'Erro ao liberar') }
  }

  const handleAddGaveta = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!camara || !newGavetaNum) return
    try {
      await createGaveta({ camaraId: camara.id, numero: String(newGavetaNum) })
      toast.success(`Gaveta ${newGavetaNum} adicionada`)
      setShowAddGaveta(false); setNewGavetaNum('')
      fetchData()
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Erro ao criar gaveta')
    }
  }

  if (error) return <ConnectionError message={error} onRetry={() => fetchData()} />
  if (loading || !camara) return <div className="animate-pulse space-y-6"><div className="h-8 bg-surface-container-high rounded w-64" /><div className="h-64 bg-surface-container-high rounded-xl" /></div>

  const gavetas = camara.gavetas || []
  const total = gavetas.length
  const ocupadas = gavetas.filter((g) => g.status === 'ocupada').length
  const livres = gavetas.filter((g) => g.status === 'livre').length
  const manutencao = gavetas.filter((g) => g.status === 'manutencao' || g.status === 'bloqueada').length

  return (
    <>
      {/* Header */}
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div>
          <button onClick={() => navigate('/chambers')} className="text-sm text-on-surface-variant hover:text-primary mb-2 flex items-center gap-1">
            <Icon name="arrowLeft" className="text-base" />Voltar
          </button>
          <h1 className="text-on-surface text-2xl font-bold flex items-center gap-3">
            <Icon name="ac_unit" className="text-3xl text-blue-500" />
            Câmara {camara.numero}
          </h1>
          <p className="text-on-surface-variant text-sm flex items-center gap-2 mt-1">
            <StatusBadge status={camara.status} />
            <span>·</span>
            <span>{camara.tipoIsolamento || 'Isolamento padrão'}</span>
          </p>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <button onClick={() => {
              // Calcula próximo número livre
              const existingNums = new Set(gavetas.map((g) => Number(g.numero)).filter((n) => !isNaN(n)))
              let next = total + 1
              while (existingNums.has(next)) next++
              setNewGavetaNum(String(next))
              setShowAddGaveta(true)
            }}
              className="flex items-center gap-1.5 px-3 py-2 text-sm border border-outline-variant rounded-lg hover:bg-surface-container-low">
              <Icon name="add_box" className="text-base" />Adicionar Gaveta
            </button>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
        <Card><div className="p-4 text-center"><p className="text-on-surface-variant text-xs uppercase font-bold">Capacidade</p><p className="text-3xl font-black mt-1">{total}</p></div></Card>
        <Card><div className="p-4 text-center"><p className="text-on-surface-variant text-xs uppercase font-bold">Ocupadas</p><p className="text-3xl font-black mt-1 text-red-600">{ocupadas}</p></div></Card>
        <Card><div className="p-4 text-center"><p className="text-on-surface-variant text-xs uppercase font-bold">Livres</p><p className="text-3xl font-black mt-1 text-green-600">{livres}</p></div></Card>
        <Card><div className="p-4 text-center"><p className="text-on-surface-variant text-xs uppercase font-bold">Manutenção</p><p className="text-3xl font-black mt-1 text-orange-500">{manutencao}</p></div></Card>
        <Card><div className="p-4 text-center"><p className="text-on-surface-variant text-xs uppercase font-bold">Temperatura</p><p className="text-3xl font-black mt-1 text-blue-600">{camara.temperaturaAtual ?? camara.temperaturaIdeal ?? '-'}°C</p></div></Card>
      </div>

      {/* Occupancy bar */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm text-on-surface-variant">Ocupação</span>
          <span className="text-sm font-bold">{total > 0 ? Math.round(ocupadas / total * 100) : 0}%</span>
        </div>
        <div className="h-3 bg-surface-container-high rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all" style={{
            width: `${total > 0 ? Math.min(ocupadas / total * 100, 100) : 0}%`,
            backgroundColor: ocupadas / total > 0.9 ? '#dc2626' : ocupadas / total > 0.7 ? '#ca8a04' : '#16a34a'
          }} />
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-outline-variant mt-6 mb-6">
        <div className="flex gap-6">
          {([['gavetas', 'Gavetas'], ['info', 'Informação']] as const).map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors ${tab === key ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-on-surface'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab: Gavetas Grid */}
      {tab === 'gavetas' && (
        <Card>
          <div className="p-6">
            {gavetas.length === 0 ? (
              <div className="text-center py-12 text-on-surface-variant">
                <Icon name="grid_view" className="text-5xl mb-3" />
                <p className="text-lg font-semibold">Sem gavetas</p>
                <p className="text-sm mt-1">Adicione gavetas a esta câmara</p>
              </div>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
                {gavetas.map((g) => {
                  const cadaver = g.cadaveres?.[0]
                  return (
                    <button key={g.id} onClick={() => setSelectedGaveta(g)}
                      className={`relative aspect-square rounded-xl flex flex-col items-center justify-center text-sm font-mono font-bold border-2 transition-all hover:scale-105 hover:shadow-md ${
                        g.status === 'livre' ? 'bg-status-available/10 dark:bg-status-available/20 border-status-available text-status-available'
                        : g.status === 'ocupada' ? 'bg-status-occupied/10 dark:bg-status-occupied/20 border-status-occupied text-status-occupied'
                        : 'bg-status-overcapacity/10 dark:bg-status-overcapacity/20 border-status-overcapacity text-status-overcapacity'
                      }`}
                      title={cadaver ? `${g.numero}: ${cadaver.nome || 'Não identificado'}` : `${g.numero}: ${g.status}`}>
                      <span className="text-base">{g.numero}</span>
                      {g.status === 'ocupada' && <span className="text-[9px] mt-0.5 opacity-60 truncate max-w-full px-1">{cadaver?.nome?.split(' ')[0] || 'NI'}</span>}
                      {g.status === 'livre' && <span className="text-[9px] mt-0.5 opacity-60">Livre</span>}
                      {(g.status === 'manutencao' || g.status === 'bloqueada') && <Icon name="build" className="text-[12px] mt-0.5 opacity-60" />}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Tab: Info */}
      {tab === 'info' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <div className="p-6 space-y-4">
              <h2 className="text-lg font-semibold flex items-center gap-2"><Icon name="info" className="text-blue-500" />Detalhes da Câmara</h2>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-on-surface-variant">Número:</span><p className="font-semibold">{camara.numero}</p></div>
                <div><span className="text-on-surface-variant">Status:</span><p className="mt-1"><StatusBadge status={camara.status} /></p></div>
                <div><span className="text-on-surface-variant">Temp. Ideal:</span><p className="font-semibold">{camara.temperaturaIdeal}°C</p></div>
                <div><span className="text-on-surface-variant">Temp. Atual:</span><p className="font-semibold">{camara.temperaturaAtual ?? '--'}°C</p></div>
                <div><span className="text-on-surface-variant">Isolamento:</span><p className="font-semibold">{camara.tipoIsolamento || 'Padrão'}</p></div>
                <div><span className="text-on-surface-variant">Criada em:</span><p className="font-semibold">{camara.createdAt ? new Date(camara.createdAt).toLocaleDateString('pt-PT') : '--'}</p></div>
              </div>
            </div>
          </Card>
          <Card>
            <div className="p-6 space-y-4">
              <h2 className="text-lg font-semibold flex items-center gap-2"><Icon name="analytics" className="text-green-500" />Estatísticas</h2>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-on-surface-variant">Total Gavetas:</span><p className="font-bold text-xl">{total}</p></div>
                <div><span className="text-on-surface-variant">Taxa Ocupação:</span><p className="font-bold text-xl">{total > 0 ? Math.round(ocupadas / total * 100) : 0}%</p></div>
                <div><span className="text-on-surface-variant">Gavetas Livres:</span><p className="font-bold text-xl text-green-600">{livres}</p></div>
                <div><span className="text-on-surface-variant">Gavetas Ocupadas:</span><p className="font-bold text-xl text-red-600">{ocupadas}</p></div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Modal: Gaveta details */}
      <Modal open={!!selectedGaveta && !showAllocate} onClose={() => setSelectedGaveta(null)} title={`Gaveta ${selectedGaveta?.numero || ''}`} size="sm">
        {selectedGaveta && (
          <div className="space-y-4">
            <div className={`p-4 rounded-xl text-center text-lg font-bold ${
              selectedGaveta.status === 'livre' ? 'bg-green-50 text-green-700'
              : selectedGaveta.status === 'ocupada' ? 'bg-red-50 text-red-700'
              : 'bg-orange-50 text-orange-700'
            }`}>
              {selectedGaveta.status === 'livre' ? 'Livre' : selectedGaveta.status === 'ocupada' ? 'Ocupada' : 'Manutenção'}
            </div>

            {selectedGaveta.status === 'ocupada' && selectedGaveta.cadaveres?.[0] && (
              <div className="p-3 bg-surface-container-low rounded-lg text-sm space-y-1">
                <p className="font-semibold text-on-surface">{selectedGaveta.cadaveres[0].nome || 'Não identificado'}</p>
                <p className="text-on-surface-variant">BI: {selectedGaveta.cadaveres[0].numeroBI || '--'}</p>
                <p className="text-on-surface-variant">Entrada: {selectedGaveta.cadaveres[0].dataHoraEntrada ? new Date(selectedGaveta.cadaveres[0].dataHoraEntrada).toLocaleDateString('pt-PT') : '--'}</p>
                <button onClick={() => navigate(`/bodies/${selectedGaveta.cadaveres[0].id}`)}
                  className="mt-2 text-primary text-xs font-medium hover:underline flex items-center gap-1">
                  <Icon name="open_in_new" className="text-sm" />Ver Detalhes do Corpo
                </button>
              </div>
            )}

            <div className="flex gap-2">
              {selectedGaveta.status === 'livre' && canManage && (
                <button onClick={() => setShowAllocate(true)} className="flex-1 px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 flex items-center justify-center gap-1.5">
                  <Icon name="person_add" className="text-base" />Alocar Corpo
                </button>
              )}
              {selectedGaveta.status === 'ocupada' && canManage && (
                <button onClick={handleFree} className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 flex items-center justify-center gap-1.5">
                  <Icon name="logout" className="text-base" />Libertar Gaveta
                </button>
              )}
              <button onClick={() => setSelectedGaveta(null)} className="flex-1 px-4 py-2.5 border border-outline-variant rounded-lg text-sm">Fechar</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: Allocate body */}
      <Modal open={showAllocate} onClose={() => setShowAllocate(false)} title="Alocar Corpo à Gaveta">
        <form onSubmit={handleAllocate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Gaveta</label>
            <p className="text-lg font-bold font-mono">{selectedGaveta?.numero}</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Corpo (sem gaveta)</label>
            <select required value={allocCadaverId} onChange={(e) => setAllocCadaverId(e.target.value)}
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm">
              <option value="">Selecione um corpo...</option>
              {cadaveresLivres.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome || 'Não identificado'} {c.numeroBI ? `(BI: ${c.numeroBI})` : ''} - {c.proveniencia}
                </option>
              ))}
            </select>
            {cadaveresLivres.length === 0 && <p className="text-xs text-on-surface-variant mt-1">Sem corpos disponíveis para alocação</p>}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowAllocate(false)} className="px-4 py-2 text-sm border border-outline-variant rounded-lg">Cancelar</button>
            <button type="submit" disabled={!allocCadaverId} className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50">Alocar</button>
          </div>
        </form>
      </Modal>

      {/* Modal: Add gaveta */}
      <Modal open={showAddGaveta} onClose={() => setShowAddGaveta(false)} title="Adicionar Gaveta" size="sm">
        <form onSubmit={handleAddGaveta} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Número da Gaveta</label>
            <input value={newGavetaNum} onChange={(e) => setNewGavetaNum(e.target.value)} required
              placeholder="Ex: 11" className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm font-mono" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowAddGaveta(false)} className="px-4 py-2 text-sm border border-outline-variant rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90">Criar Gaveta</button>
          </div>
        </form>
      </Modal>
    </>
  )
}

