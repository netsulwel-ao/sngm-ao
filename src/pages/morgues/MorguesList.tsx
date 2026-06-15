import { useState, useEffect } from 'react'
import { api } from '../../services/api'
import toast from 'react-hot-toast'
import { Icon } from '../../components/common/Icon'

interface Morgue {
  id: string
  nome: string
  provincia: { nome: string }
  municipio: string
  endereco?: string
  capacidadeTotal: number
  telefone?: string
  status: string
  _count?: { camaras: number; cadaveres: number; usuarios: number }
}

interface Provincia {
  id: string
  nome: string
}

export function MorguesList() {
  const [morgues, setMorgues] = useState<Morgue[]>([])
  const [provincias, setProvincias] = useState<Provincia[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ nome: '', provinciaId: '', municipio: '', endereco: '', capacidadeTotal: 30, telefone: '' })

  const fetchMorgues = () => {
    setLoading(true)
    api.get('/morgues')
      .then(({ data }) => setMorgues(data.data ?? []))
      .catch(() => toast.error('Erro ao carregar morgues'))
      .finally(() => setLoading(false))
  }

  const fetchProvincias = () => {
    api.get('/provincias')
      .then(({ data }) => setProvincias(data.data ?? data ?? []))
      .catch(() => {})
  }

  useEffect(() => { fetchMorgues(); fetchProvincias() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/morgues', form)
      toast.success('Morgue criada com sucesso')
      setShowCreate(false)
      setForm({ nome: '', provinciaId: '', municipio: '', endereco: '', capacidadeTotal: 30, telefone: '' })
      fetchMorgues()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erro ao criar morgue')
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-primary">Gestão de Morgues</h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">Administrar morgues do sistema nacional</p>
        </div>
        <button onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-6 h-12 bg-primary text-on-primary rounded-lg font-label-md font-bold hover:opacity-90">
          <Icon name="add" /> Nova Morgue
        </button>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-3">{[1,2,3].map(i => <div key={i} className="h-20 bg-surface-container-high rounded-lg" />)}</div>
      ) : morgues.length === 0 ? (
        <div className="text-center py-16 text-on-surface-variant">
          <Icon name="location_city" className="text-5xl mb-4" />
          <p className="font-body-lg">Nenhuma morgue encontrada</p>
          <p className="font-body-md mt-1">Crie a primeira morgue clicando em "Nova Morgue"</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {morgues.map(m => (
            <div key={m.id} className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 flex justify-between items-center">
              <div>
                <p className="font-body-md font-bold text-on-surface">{m.nome}</p>
                <p className="font-label-sm text-on-surface-variant">{m.provincia?.nome} - {m.municipio}</p>
                <p className="font-label-sm text-on-surface-variant">Capacidade: {m.capacidadeTotal} | Status: {m.status}</p>
              </div>
              <div className="flex gap-4 text-sm text-on-surface-variant">
                <span>{m._count?.camaras ?? 0} Câmaras</span>
                <span>{m._count?.cadaveres ?? 0} Cadáveres</span>
                <span>{m._count?.usuarios ?? 0} Utilizadores</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowCreate(false)}>
          <div className="bg-surface-container-lowest rounded-xl p-6 w-full max-w-lg shadow-xl" onClick={e => e.stopPropagation()}>
            <h2 className="font-headline-md text-headline-md text-primary mb-4">Registar Nova Morgue</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Nome</label>
                <input required value={form.nome} onChange={e => setForm({...form, nome: e.target.value})}
                  className="w-full h-12 px-4 bg-clinical-bg border border-outline-variant rounded-lg font-body-md" placeholder="Nome da morgue" />
              </div>
              <div>
                <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Província</label>
                <select required value={form.provinciaId} onChange={e => setForm({...form, provinciaId: e.target.value})}
                  className="w-full h-12 px-4 bg-clinical-bg border border-outline-variant rounded-lg font-body-md">
                  <option value="">Selecionar...</option>
                  {provincias.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Município</label>
                <input required value={form.municipio} onChange={e => setForm({...form, municipio: e.target.value})}
                  className="w-full h-12 px-4 bg-clinical-bg border border-outline-variant rounded-lg font-body-md" placeholder="Município" />
              </div>
              <div>
                <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Endereço</label>
                <input value={form.endereco} onChange={e => setForm({...form, endereco: e.target.value})}
                  className="w-full h-12 px-4 bg-clinical-bg border border-outline-variant rounded-lg font-body-md" placeholder="Endereço" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Capacidade Total</label>
                  <input type="number" required value={form.capacidadeTotal} onChange={e => setForm({...form, capacidadeTotal: Number(e.target.value)})}
                    className="w-full h-12 px-4 bg-clinical-bg border border-outline-variant rounded-lg font-body-md" />
                </div>
                <div>
                  <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Telefone</label>
                  <input value={form.telefone} onChange={e => setForm({...form, telefone: e.target.value})}
                    className="w-full h-12 px-4 bg-clinical-bg border border-outline-variant rounded-lg font-body-md" placeholder="+244 999 000 000" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowCreate(false)}
                  className="h-12 px-6 border border-outline rounded-lg font-label-md text-on-surface-variant">Cancelar</button>
                <button type="submit"
                  className="h-12 px-6 bg-primary text-on-primary rounded-lg font-label-md hover:opacity-90">Criar Morgue</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
