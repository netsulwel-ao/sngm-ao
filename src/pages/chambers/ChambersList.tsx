import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getCamaras, createCamara, getNextCode, updateCamara } from '../../services/chamber.service'
import { api } from '../../services/api'
import type { Camara } from '../../types'
import { useAuthStore } from '../../store/authStore'
import { Card } from '../../components/common/Card'
import { ConnectionError } from '../../components/common/ConnectionError'
import { StatusBadge } from '../../components/common/StatusBadge'
import { Modal } from '../../components/common/Modal'
import { Icon } from '../../components/common/Icon'
import toast from 'react-hot-toast'

const TABS = [
  { id: 'painel', label: 'Painel de Câmaras', icon: 'folder_open' },
  { id: 'mapa', label: 'Mapa de Gavetas', icon: 'map' },
  { id: 'alocar', label: 'Alocar Corpo', icon: 'map_pin' },
  { id: 'mover', label: 'Mover Corpo', icon: 'arrows_rotate' },
  { id: 'temperaturas', label: 'Temperaturas', icon: 'thermostat' },
] as const

export function ChambersList() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const activeTab = searchParams.get('view') || 'painel'
  const user = useAuthStore((s) => s.user)
  const canCreate = user?.perfil === 'Administrador Local' || user?.perfil === 'Administrador Nacional'
  const [chambers, setChambers] = useState<Camara[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [nextCode, setNextCode] = useState('')
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [morgues, setMorgues] = useState<{ id: string; nome: string }[]>([])
  const [form, setForm] = useState({ numero: '', temperaturaIdeal: -2, status: 'ativa', tipoIsolamento: 'padrão', quantidadeGavetas: 10, morgueId: '' })

  const fetchData = (signal?: { cancelled: boolean }) => {
    setLoading(true); setError(null)
    getCamaras({ limit: 100 })
      .then((res) => {
        if (signal?.cancelled) return
        if (Array.isArray(res)) setChambers(res); else setError('Resposta inválida')
      })
      .catch((err) => {
        if (signal?.cancelled) return
        if (err.response?.status === 429) {
          setTimeout(() => { if (!signal?.cancelled) fetchData(signal) }, 1000)
          return
        }
        setError(err.response?.data?.message || err.response?.data?.error || 'Erro de ligação ao servidor')
      })
      .finally(() => { if (!signal?.cancelled) setLoading(false) })
  }

  useEffect(() => {
    const signal = { cancelled: false }
    fetchData(signal)
    return () => { signal.cancelled = true }
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const code = form.numero || nextCode || String(Date.now()).slice(-5)
      const created = await createCamara({
        numero: code,
        temperaturaIdeal: form.temperaturaIdeal,
        status: form.status,
        tipoIsolamento: form.tipoIsolamento,
        quantidadeGavetas: form.quantidadeGavetas,
        morgueId: form.morgueId || undefined,
      })
      toast.success(`Câmara ${created.numero} criada com ${form.quantidadeGavetas} gavetas`)
      setShowCreate(false)
      setForm({ numero: '', temperaturaIdeal: -2, status: 'ativa', tipoIsolamento: 'padrão', quantidadeGavetas: 10, morgueId: '' })
      fetchData()
    } catch (err: any) {
      console.error('Create chamber error:', err.response?.data || err.message || err)
      toast.error(err.response?.data?.message || err.response?.data?.error || 'Erro ao criar')
    }
  }

  const handleToggleStatus = async (ch: Camara) => {
    const newStatus = ch.status === 'ativa' ? 'inativa' : 'ativa'
    try {
      await updateCamara(ch.id, { status: newStatus })
      toast.success(`Câmara ${ch.numero} ${newStatus === 'ativa' ? 'activada' : 'desactivada'}`)
      setOpenMenuId(null)
      fetchData()
    } catch (err: any) { toast.error(err.response?.data?.message || err.response?.data?.error || 'Erro ao actualizar') }
  }

  if (error) return <ConnectionError message={error} onRetry={() => fetchData()} />
  if (loading) return <div className="animate-pulse grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{[1, 2, 3].map((i) => <div key={i} className="h-56 bg-surface-container-high rounded-xl" />)}</div>

  const data = chambers || []
  const totalPositions = data.reduce((a, c) => a + (c.gavetas?.length || 0), 0)
  const usedPositions = data.reduce((a, c) => a + (c.gavetas?.filter((p) => p.status === 'ocupada').length || 0), 0)

  const renderTabs = () => (
    <div className="flex gap-1 p-1 bg-surface-container-high rounded-xl mb-6">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => navigate(`/chambers?view=${tab.id}`)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === tab.id
              ? 'bg-surface-container-lowest text-primary shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Icon name={tab.icon} className="text-base" />
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  )

  // Vista Mapa de Gavetas - grelha visual de todas as gavetas
  const renderMapaGavetas = () => (
    <div className="space-y-6">
      {data.length === 0 ? (
        <div className="text-center py-16">
          <Icon name="snowflake" className="text-5xl text-on-surface-variant/30 mb-3" />
          <p className="text-on-surface-variant">Nenhuma câmara registada</p>
        </div>
      ) : data.map((ch) => (
        <Card key={ch.id}>
          <div className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-on-surface">Câmara {ch.numero}</h3>
                <p className="text-xs text-on-surface-variant">{ch.gavetas?.length || 0} gavetas · {ch.temperaturaAtual ?? ch.temperaturaIdeal}°C</p>
              </div>
              <StatusBadge status={ch.status} />
            </div>
            <div className="grid grid-cols-8 sm:grid-cols-10 md:grid-cols-12 gap-2">
              {ch.gavetas?.map((pos) => (
                <div
                  key={pos.numero}
                  className={`aspect-square rounded-lg flex flex-col items-center justify-center text-xs font-mono border-2 cursor-pointer transition-transform hover:scale-105 ${
                    pos.status === 'livre'
                      ? 'bg-status-available/10 dark:bg-status-available/20 border-status-available text-status-available'
                      : pos.status === 'ocupada'
                      ? 'bg-status-occupied/10 dark:bg-status-occupied/20 border-status-occupied text-status-occupied'
                      : 'bg-status-maintenance/10 dark:bg-status-maintenance/20 border-status-maintenance text-status-maintenance'
                  }`}
                  onClick={() => navigate(`/chambers/${ch.id}`)}
                  title={`Gaveta ${pos.numero}: ${pos.status}`}
                >
                  <span className="font-bold">{pos.numero}</span>
                  <span className="text-[9px] uppercase">{pos.status === 'ocupada' ? 'OCP' : pos.status === 'livre' ? 'LIV' : 'MAN'}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      ))}
    </div>
  )

  // Vista Alocar Corpo - lista de gavetas livres para alocar
  const renderAlocarCorpo = () => {
    const gavetasLivres = data.flatMap((ch) =>
      (ch.gavetas || []).filter((g) => g.status === 'livre').map((g) => ({ ...g, camara: ch.numero }))
    )
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-on-surface-variant mb-4">
          <Icon name="info" className="text-base" />
          <span>{gavetasLivres.length} gavetas disponíveis para alocação</span>
        </div>
        {gavetasLivres.length === 0 ? (
          <Card>
            <div className="p-8 text-center">
              <Icon name="do_not_disturb" className="text-4xl text-on-surface-variant/30 mb-2" />
              <p className="text-on-surface-variant">Nenhuma gaveta livre disponível</p>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {gavetasLivres.map((g) => (
              <Card key={g.id}>
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                      <Icon name="bed" className="text-green-600 dark:text-green-400 text-lg" />
                    </div>
                    <div>
                      <p className="font-bold text-on-surface text-sm">Gaveta {g.numero}</p>
                      <p className="text-xs text-on-surface-variant">Câmara {g.camara}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/bodies?alocar=${g.id}`)}
                    className="px-3 py-1.5 text-xs font-medium bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    Alocar
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    )
  }

  // Vista Mover Corpo - lista de gavetas ocupadas
  const renderMoverCorpo = () => {
    const gavetasOcupadas = data.flatMap((ch) =>
      (ch.gavetas || []).filter((g) => g.status === 'ocupada').map((g) => ({ ...g, camara: ch.numero }))
    )
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-on-surface-variant mb-4">
          <Icon name="info" className="text-base" />
          <span>{gavetasOcupadas.length} corpos alocados</span>
        </div>
        {gavetasOcupadas.length === 0 ? (
          <Card>
            <div className="p-8 text-center">
              <Icon name="inbox" className="text-4xl text-on-surface-variant/30 mb-2" />
              <p className="text-on-surface-variant">Nenhum corpo alocado</p>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {gavetasOcupadas.map((g) => (
              <Card key={g.id}>
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                      <Icon name="person" className="text-red-600 dark:text-red-400 text-lg" />
                    </div>
                    <div>
                      <p className="font-bold text-on-surface text-sm">Gaveta {g.numero}</p>
                      <p className="text-xs text-on-surface-variant">Câmara {g.camara}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/chambers/${data.find((c) => c.gavetas?.some((gv) => gv.id === g.id))?.id}`)}
                    className="px-3 py-1.5 text-xs font-medium bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
                  >
                    Mover
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    )
  }

  // Vista Temperaturas - registo de temperaturas por câmara
  const renderTemperaturas = () => (
    <div className="space-y-4">
      {data.length === 0 ? (
        <Card>
          <div className="p-8 text-center">
            <Icon name="thermostat" className="text-4xl text-on-surface-variant/30 mb-2" />
            <p className="text-on-surface-variant">Nenhuma câmara registada</p>
          </div>
        </Card>
      ) : (
        <Card>
          <div className="p-5">
            <h3 className="text-base font-bold text-on-surface mb-4">Registo de Temperaturas</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-outline-variant">
                    <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Câmara</th>
                    <th className="text-center py-3 px-4 font-semibold text-on-surface-variant">Temp. Ideal</th>
                    <th className="text-center py-3 px-4 font-semibold text-on-surface-variant">Temp. Atual</th>
                    <th className="text-center py-3 px-4 font-semibold text-on-surface-variant">Estado</th>
                    <th className="text-center py-3 px-4 font-semibold text-on-surface-variant">Gavetas</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((ch) => {
                    const tempAtual = ch.temperaturaAtual ?? null
                    const tempIdeal = ch.temperaturaIdeal ?? null
                    const isOk = tempAtual !== null && tempIdeal !== null && Math.abs(tempAtual - tempIdeal) <= 2
                    return (
                      <tr key={ch.id} className="border-b border-outline-variant hover:bg-surface-container-low">
                        <td className="py-3 px-4 font-medium text-on-surface">Câmara {ch.numero}</td>
                        <td className="py-3 px-4 text-center font-mono text-blue-500">{tempIdeal !== null ? `${tempIdeal}°C` : '--'}</td>
                        <td className={`py-3 px-4 text-center font-mono font-bold ${tempAtual !== null ? (Math.abs(tempAtual - (tempIdeal ?? 0)) > 5 ? 'text-red-500' : Math.abs(tempAtual - (tempIdeal ?? 0)) > 2 ? 'text-amber-500' : 'text-green-500') : 'text-on-surface-variant'}`}>
                          {tempAtual !== null ? `${tempAtual}°C` : '--'}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${isOk ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                            {isOk ? 'Normal' : 'Alerta'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center text-on-surface-variant">{ch.gavetas?.length || 0}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      )}
    </div>
  )

  const renderContent = () => {
    switch (activeTab) {
      case 'mapa':
        return renderMapaGavetas()
      case 'alocar':
        return renderAlocarCorpo()
      case 'mover':
        return renderMoverCorpo()
      case 'temperaturas':
        return renderTemperaturas()
      default:
        return null // painel usa a vista original (cards de câmaras)
    }
  }

  return (
    <>
      <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
        <div>
          <h1 className="text-on-surface text-4xl font-black leading-tight tracking-[-0.033em]">Câmaras & Gavetas</h1>
          <p className="text-on-surface-variant text-sm mt-1">{totalPositions} gavetas · {usedPositions} ocupadas ({totalPositions > 0 ? Math.round(usedPositions / totalPositions * 100) : 0}%)</p>
        </div>
        {canCreate && activeTab === 'painel' && (
          <button onClick={async () => {
            try {
              const res = await getNextCode(); setNextCode(res.code)
            } catch { setNextCode('') }
            if (!user?.morgueId) {
              try {
                const { data } = await api.get('/morgues')
                setMorgues((Array.isArray(data) ? data : data?.data || []).map((m: any) => ({ id: m.id, nome: m.nome })))
              } catch {}
            }
            setShowCreate(true)
          }}
            className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors">
            <Icon name="plus" className="text-base" />Nova Câmara
          </button>
        )}
      </div>

      {renderTabs()}

      {activeTab !== 'painel' ? (
        renderContent()
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.length === 0 ? (
          <div className="col-span-full text-center py-16">
            <Icon name="snowflake" className="text-5xl text-on-surface-variant/30 mb-3" />
            <p className="text-on-surface-variant">Nenhuma câmara registada</p>
            <p className="text-sm text-on-surface-variant mt-1">Clique em "Nova Câmara" para adicionar</p>
          </div>
        ) : data.map((ch) => {
          const total = ch.gavetas?.length || 0
          const used = ch.gavetas?.filter((p) => p.status === 'ocupada').length || 0
          const occPct = total > 0 ? Math.min(used / total * 100, 100) : 0
          const barColor = occPct > 90 ? '#dc2626' : occPct > 70 ? '#ca8a04' : '#16a34a'
          return (
            <Card key={ch.id}>
              <div className="p-6 cursor-pointer" onClick={() => navigate(`/chambers/${ch.id}`)}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-on-surface">Câmara {ch.numero}</h2>
                    <p className="text-sm text-on-surface-variant">{ch.gavetas?.length || 0} gavetas</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="text-right">
                      <StatusBadge status={ch.status} />
                      {(ch.temperaturaAtual != null || ch.temperaturaIdeal != null) && (
                        <p className={`text-xs font-mono mt-1 ${(ch.temperaturaAtual ?? ch.temperaturaIdeal) > 5 ? 'text-orange-500' : 'text-blue-500'}`}>
                          {ch.temperaturaAtual ?? ch.temperaturaIdeal}°C
                        </p>
                      )}
                    </div>
                    <div className="relative">
                      <button onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === ch.id ? null : ch.id) }}
                        className="p-1 rounded hover:bg-surface-container-high">
                        <Icon name="moreVertical" className="text-lg text-on-surface-variant" />
                      </button>
                      {openMenuId === ch.id && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={(e) => { e.stopPropagation(); setOpenMenuId(null) }} />
                          <div className="absolute right-0 top-8 z-20 bg-surface-container-lowest rounded-lg shadow-lg border border-outline-variant py-1 min-w-[160px]">
                            <button onClick={(e) => { e.stopPropagation(); navigate(`/chambers/${ch.id}`); setOpenMenuId(null) }}
                              className="w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-surface-container-low flex items-center gap-2">
                              <Icon name="eye" className="text-base" />Ver Detalhes
                            </button>
                            {canCreate && (
                              <button onClick={(e) => { e.stopPropagation(); setOpenMenuId(null) }}
                                className="w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-surface-container-low flex items-center gap-2">
                                <Icon name="wrench" className="text-base" />Manutenção
                              </button>
                            )}
                            {canCreate && (
                              <button onClick={(e) => { e.stopPropagation(); setOpenMenuId(null); handleToggleStatus(ch) }}
                                className={`w-full text-left px-4 py-2 text-sm hover:bg-surface-container-low flex items-center gap-2 ${ch.status === 'ativa' ? 'text-orange-600' : 'text-green-600'}`}>
                                <Icon name={ch.status === 'ativa' ? 'pause_circle' : 'play_circle'} className="text-base" />
                                {ch.status === 'ativa' ? 'Desactivar' : 'Activar'}
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <div className="flex-1 h-2 bg-surface-container-high rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${occPct}%`, backgroundColor: barColor }} />
                  </div>
                  <span className="text-sm font-medium text-on-surface-variant">{used}/{total}</span>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {ch.gavetas?.map((pos) => (
                    <div key={pos.numero}
                      className={`aspect-square rounded-lg flex items-center justify-center text-xs font-mono font-medium border-2 ${
                        pos.status === 'livre' ? 'bg-status-available/10 dark:bg-status-available/20 border-status-available text-status-available'
                        : pos.status === 'ocupada' ? 'bg-status-occupied/10 dark:bg-status-occupied/20 border-status-occupied text-status-occupied'
                        : 'bg-status-maintenance/10 dark:bg-status-maintenance/20 border-status-maintenance text-status-maintenance'
                      }`}
                      title={`${pos.numero}: ${pos.status}`}>
                      {pos.numero}
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center mt-3 pt-3 border-t border-outline-variant/30">
                  <span className="text-xs text-on-surface-variant">Última manutenção: --</span>
                  <span className="text-xs text-on-surface-variant">{ch.createdAt ? new Date(ch.createdAt).toLocaleDateString('pt-PT') : ''}</span>
                </div>
              </div>
            </Card>
          )
        })}
      </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nova Câmara">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Número (gerado automaticamente)</label>
            <div className="flex items-center gap-2 px-3 py-2 text-sm bg-surface-container-high rounded-lg border border-outline-variant text-on-surface font-mono">
              <Icon name="tag" className="text-base" />
              {nextCode || 'A calcular...'}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Número (opcional)</label>
              <input value={form.numero} onChange={(e) => setForm({ ...form, numero: e.target.value })}
                placeholder="Ex: 1" className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Qtd. Gavetas</label>
              <input type="number" min={1} max={50} value={form.quantidadeGavetas}
                onChange={(e) => setForm({ ...form, quantidadeGavetas: Number(e.target.value) })}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" />
            </div>
          </div>
          {!user?.morgueId && (
            <div>
              <label className="block text-sm font-medium mb-1">Morgue</label>
              <select value={form.morgueId} onChange={(e) => setForm({ ...form, morgueId: e.target.value })}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm">
                <option value="">Seleccione uma morgue</option>
                {morgues.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
              </select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Temperatura Ideal (°C)</label>
              <input type="number" step="0.5" value={form.temperaturaIdeal}
                onChange={(e) => setForm({ ...form, temperaturaIdeal: Number(e.target.value) })}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tipo Isolamento</label>
              <select value={form.tipoIsolamento} onChange={(e) => setForm({ ...form, tipoIsolamento: e.target.value })}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm">
                <option value="padrão">Padrão</option>
                <option value="reforçado">Reforçado</option>
                <option value="industrial">Industrial</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm border border-outline-variant rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90">Criar Câmara</button>
          </div>
        </form>
      </Modal>
    </>
  )
}

