import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { createBody } from '../../services/body.service'
import { getChambers } from '../../services/chamber.service'
import { updateChamberPosition } from '../../services/chamber.service'
import type { Body, Chamber } from '../../types'
import { Card } from '../../components/common/Card'
import { Modal } from '../../components/common/Modal'
import { ConnectionError } from '../../components/common/ConnectionError'
import { Icon } from '../../components/common/Icon'
import toast from 'react-hot-toast'

type Step = 'entrada' | 'identificacao' | 'documentacao' | 'revisao'

export function BodyEntry() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('entrada')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [chambers, setChambers] = useState<Chamber[]>([])
  const [form, setForm] = useState({
    identified: true,
    name: '', age: '', gender: '', document: '',
    origin: '', entryDate: new Date().toISOString().slice(0, 10),
    entryTime: new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }),
    observations: '',
    documents: [] as { name: string; file: File }[],
    chamberId: '',
    positionCode: '',
  })
  const [successBody, setSuccessBody] = useState<Body | null>(null)

  useEffect(() => {
    getChambers({ limit: 100 })
      .then((res) => { if (Array.isArray(res)) setChambers(res) })
      .catch(() => {})
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const selectedChamber = chambers.find((c) => c.id === form.chamberId)
  const freePositions = selectedChamber?.positions?.filter((p) => p.status === 'livre') || []

  const handleSubmit = async () => {
    setLoading(true); setError(null)
    try {
      console.log('[BodyEntry] SUBMITTING form values:', { chamberId: form.chamberId, positionCode: form.positionCode, origin: form.origin })
      const body = await createBody({
        entryDate: form.entryDate, entryTime: form.entryTime,
        origin: form.origin, observations: form.observations, status: 'entrada',
        identification: {
          identified: form.identified,
          name: form.identified ? form.name : undefined,
          age: form.age ? Number(form.age) : undefined,
          gender: form.gender || undefined,
          document: form.document || undefined,
        },
      })
      console.log('[BodyEntry] body created:', { id: body.id, code: body.code })
      if (form.chamberId && form.positionCode) {
        console.log('[BodyEntry] allocating body to chamber:', { chamberId: form.chamberId, positionCode: form.positionCode, bodyId: body.id })
        await updateChamberPosition(form.chamberId, form.positionCode, body.id)
        console.log('[BodyEntry] allocation successful')
      }
      toast.success(form.chamberId ? 'Corpo registado e alocado à câmara' : 'Corpo registado com sucesso')
      setSuccessBody(body)
    } catch (err: any) {
      console.error('[BodyEntry] error:', err.response?.data || err.message)
      setError(err.response?.data?.error || 'Erro de ligação ao servidor')
    } finally { setLoading(false) }
  }

  if (error) return <ConnectionError message={error} onRetry={() => setError(null)} />

  const steps: { key: Step; label: string; icon: string }[] = [
    { key: 'entrada', label: 'Dados de Entrada', icon: 'login' },
    { key: 'identificacao', label: 'Identificação', icon: 'badge' },
    { key: 'documentacao', label: 'Documentação', icon: 'description' },
    { key: 'revisao', label: 'Revisão', icon: 'checklist' },
  ]

  const stepIndex = steps.findIndex((s) => s.key === step)

  const renderStep = () => {
    switch (step) {
      case 'entrada':
        return (
          <div className="space-y-6">
            <h2 className="text-[22px] font-bold text-gray-900 dark:text-white">Dados de Entrada</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Origem</label>
                <select name="origin" value={form.origin} onChange={handleChange}
                  className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-primary/50 focus:border-primary/50">
                  <option value="">Selecione</option>
                  <option>Hospital</option><option>Via Pública</option><option>Domicílio</option>
                  <option>Instituto Médico Legal</option><option>Outro</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Data de Entrada</label>
                <input type="date" name="entryDate" value={form.entryDate} onChange={handleChange}
                  className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-primary/50 focus:border-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Hora de Entrada</label>
                <input type="time" name="entryTime" value={form.entryTime} onChange={handleChange}
                  className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-primary/50 focus:border-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Responsável pela Entrada</label>
                <input placeholder="Nome do responsável"
                  className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-primary/50 focus:border-primary/50" />
              </div>
            </div>

            <hr className="border-gray-200 dark:border-gray-700" />

            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Alocação à Câmara</h3>
              <p className="text-sm text-gray-500 mb-4">Selecione a câmara e posição onde o corpo será armazenado (opcional nesta etapa).</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Câmara</label>
                  <select value={form.chamberId} onChange={(e) => setForm({ ...form, chamberId: e.target.value, positionCode: '' })}
                    className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-primary/50 focus:border-primary/50">
                    <option value="">Sem alocação imediata</option>
                    {chambers.filter((c) => c.status === 'ativa' && c.positions?.some((p) => p.status === 'livre')).map((c) => {
                      const livres = c.positions?.filter((p) => p.status === 'livre').length || 0
                      return <option key={c.id} value={c.id}>{c.name || c.code} ({livres} livre(s))</option>
                    })}
                  </select>
                </div>
                {form.chamberId && (
                  <div>
                    <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Posição</label>
                    <select value={form.positionCode} onChange={(e) => setForm({ ...form, positionCode: e.target.value })}
                      className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-primary/50 focus:border-primary/50">
                      <option value="">Selecione uma posição</option>
                      {freePositions.map((p) => (
                        <option key={p.code} value={p.code}>{p.code}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              {form.chamberId && selectedChamber && (
                <div className="mt-4 flex gap-2">
                  {selectedChamber.positions?.map((p) => (
                    <div key={p.code}
                      className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs font-mono font-medium border-2 cursor-pointer transition-all ${
                        form.positionCode === p.code ? 'ring-2 ring-primary ring-offset-2' : ''
                      } ${
                        p.status === 'livre' ? 'bg-green-50 border-green-300 text-green-700'
                        : p.status === 'ocupado' ? 'bg-red-50 border-red-300 text-red-700'
                        : 'bg-orange-50 border-orange-300 text-orange-700'
                      }`}
                      title={`${p.code}: ${p.status === 'livre' ? 'Livre' : p.status === 'ocupado' ? 'Ocupado' : 'Reservado'}`}
                      onClick={() => { if (p.status === 'livre') setForm({ ...form, positionCode: p.code }) }}>
                      {p.code}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Observações</label>
              <textarea name="observations" value={form.observations} onChange={handleChange} rows={3}
                className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-primary/50 focus:border-primary/50"
                placeholder="Observações de entrada..." />
            </div>
          </div>
        )
      case 'identificacao':
        return (
          <div className="space-y-6">
            <h2 className="text-[22px] font-bold text-gray-900 dark:text-white">Identificação do Corpo</h2>
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Estado de Identificação</label>
              <div className="flex h-10 w-full max-w-sm rounded-lg bg-background-light dark:bg-gray-700/50 p-1">
                <label className="flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-md px-2 has-[:checked]:bg-white dark:has-[:checked]:bg-gray-700 has-[:checked]:shadow-sm has-[:checked]:text-gray-900 dark:has-[:checked]:text-white text-gray-500 text-sm font-medium transition-all">
                  <span>Identificado</span>
                  <input checked={form.identified} onChange={() => setForm({ ...form, identified: true })} className="invisible w-0" type="radio" />
                </label>
                <label className="flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-md px-2 has-[:checked]:bg-white dark:has-[:checked]:bg-gray-700 has-[:checked]:shadow-sm has-[:checked]:text-gray-900 dark:has-[:checked]:text-white text-gray-500 text-sm font-medium transition-all">
                  <span>Não Identificado</span>
                  <input checked={!form.identified} onChange={() => setForm({ ...form, identified: false })} className="invisible w-0" type="radio" />
                </label>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <div><label className="block text-sm font-medium mb-2">Nome Completo</label><input name="name" value={form.name} onChange={handleChange} disabled={!form.identified} className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-primary/50 focus:border-primary/50 disabled:bg-gray-100" placeholder="Insira o nome completo" /></div>
              <div><label className="block text-sm font-medium mb-2">Idade Aproximada</label><input name="age" type="number" value={form.age} onChange={handleChange} className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-primary/50 focus:border-primary/50" placeholder="Ex: 45" /></div>
              <div><label className="block text-sm font-medium mb-2">Sexo</label><select name="gender" value={form.gender} onChange={handleChange} className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-primary/50 focus:border-primary/50"><option value="">Selecione</option><option>Masculino</option><option>Feminino</option><option>Indeterminado</option></select></div>
              <div><label className="block text-sm font-medium mb-2">Documento</label><input name="document" value={form.document} onChange={handleChange} className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-primary/50 focus:border-primary/50" placeholder="Nº de documento" /></div>
              <div><label className="block text-sm font-medium mb-2">Nacionalidade</label><input placeholder="Nacionalidade" className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-primary/50 focus:border-primary/50" /></div>
              <div><label className="block text-sm font-medium mb-2">Naturalidade</label><input placeholder="Naturalidade" className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-primary/50 focus:border-primary/50" /></div>
            </div>
          </div>
        )
      case 'documentacao':
        return (
          <div className="space-y-6">
            <h2 className="text-[22px] font-bold text-gray-900 dark:text-white">Documentação</h2>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
              <Icon name="cloud_upload" className="text-4xl text-gray-400 mb-2" />
              <p className="text-sm text-gray-500 mb-1">Arraste ficheiros aqui ou clique para selecionar</p>
              <p className="text-xs text-gray-400 mb-4">Fotos, documentos, relatórios (PDF, JPG, PNG)</p>
              <label className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg cursor-pointer hover:bg-primary/90">
                <Icon name="add" className="text-lg" /><span className="text-sm">Adicionar Ficheiros</span>
                <input type="file" multiple className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files || [])
                    setForm({ ...form, documents: [...form.documents, ...files.map((f) => ({ name: f.name, file: f }))] }
                  )}} />
              </label>
            </div>
            {form.documents.length > 0 && (
              <div className="space-y-2">{form.documents.map((d, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-3"><Icon name="description" className="text-gray-400" /><span className="text-sm text-gray-900">{d.name}</span></div>
                  <button onClick={() => setForm({ ...form, documents: form.documents.filter((_, j) => j !== i) })} className="text-red-500 text-sm">Remover</button>
                </div>
              ))}</div>
            )}
          </div>
        )
      case 'revisao':
        return (
          <div className="space-y-6">
            <h2 className="text-[22px] font-bold text-gray-900 dark:text-white">Revisão do Registo</h2>
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <p className="text-sm text-blue-700 dark:text-blue-300 flex items-center gap-2">
                <Icon name="info" className="text-lg" />
                Reveja os dados antes de confirmar o registo de entrada do corpo.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold mb-3">Dados de Entrada</h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between"><dt className="text-gray-500">Origem</dt><dd>{form.origin || '-'}</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-500">Data</dt><dd>{form.entryDate}</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-500">Hora</dt><dd>{form.entryTime}</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-500">Câmara</dt><dd>{selectedChamber ? `${selectedChamber.name || selectedChamber.code}/${form.positionCode}` : 'Não alocado'}</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-500">Observações</dt><dd>{form.observations || '-'}</dd></div>
                </dl>
              </div>
              <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold mb-3">Identificação</h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between"><dt className="text-gray-500">Estado</dt><dd>{form.identified ? 'Identificado' : 'Não Identificado'}</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-500">Nome</dt><dd>{form.name || '-'}</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-500">Idade</dt><dd>{form.age || '-'}</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-500">Sexo</dt><dd>{form.gender || '-'}</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-500">Documento</dt><dd>{form.document || '-'}</dd></div>
                </dl>
              </div>
              <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold mb-3">Documentação</h3>
                <p className="text-sm text-gray-500">{form.documents.length} ficheiro(s) anexado(s)</p>
              </div>
            </div>
          </div>
        )
    }
  }

  const canNext = () => {
    if (step === 'entrada') return form.origin && form.entryDate
    return true
  }

  return (
    <>
      <div className="flex flex-wrap justify-between gap-3 mb-8">
        <p className="text-gray-900 dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">Registo de Entrada</p>
      </div>

      <div className="flex items-center gap-0 mb-8 bg-white dark:bg-gray-800 rounded-lg p-1 shadow-sm border border-gray-200 dark:border-gray-700">
        {steps.map((s, i) => (
          <button key={s.key} onClick={() => { if (i < stepIndex) setStep(s.key) }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium rounded-md transition-all ${step === s.key ? 'bg-primary text-white shadow-sm' : i < stepIndex ? 'text-primary hover:bg-blue-50' : 'text-gray-400 hover:text-gray-600'}`}>
            <Icon name={s.icon} className="text-lg" />
            <span className="hidden sm:inline">{s.label}</span>
          </button>
        ))}
      </div>

      <Card>
        <div className="p-6">{renderStep()}</div>
        <div className="flex justify-between items-center p-6 bg-background-light dark:bg-gray-800/30 rounded-b-xl border-t border-gray-200 dark:border-gray-700">
          <button type="button" onClick={() => {
            if (stepIndex > 0) setStep(steps[stepIndex - 1].key)
            else navigate('/bodies')
          }}
            className="flex items-center gap-2 px-6 h-11 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 text-base font-medium transition-colors">
            {stepIndex > 0 ? <><Icon name="arrow_back" />Anterior</> : 'Cancelar'}
          </button>
          <button type="button" onClick={() => {
            if (stepIndex < steps.length - 1) setStep(steps[stepIndex + 1].key)
            else handleSubmit()
          }} disabled={(step !== 'revisao' && !canNext()) || loading}
            className="flex items-center gap-2 px-8 h-11 rounded-lg bg-primary text-white text-base font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
            {loading ? 'A salvar...' : step === 'revisao' ? 'Confirmar Registo' : <><span className="hidden sm:inline">Seguinte</span><Icon name="arrow_forward" /></>}
          </button>
        </div>
      </Card>

      <Modal open={!!successBody} onClose={() => setSuccessBody(null)} title="" size="sm">
        <div className="text-center space-y-6">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <Icon name="check_circle" className="text-4xl text-green-600" />
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Corpo registado com sucesso!</h2>
            {successBody && (
              <p className="text-3xl font-mono font-bold text-primary mt-2">{successBody.code}</p>
            )}
          </div>
          <div className="flex flex-col gap-3">
            <button onClick={() => successBody && navigate(`/bodies/${successBody.id}`)}
              className="w-full px-4 py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-primary/90">
              Ver Detalhes
            </button>
            <button onClick={() => window.location.reload()}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg font-medium hover:bg-gray-50">
              Registrar Novo Corpo
            </button>
            <button onClick={() => navigate('/')}
              className="w-full px-4 py-2.5 text-sm text-gray-500 hover:text-gray-700">
              Voltar ao Dashboard
            </button>
          </div>
        </div>
      </Modal>
    </>
  )
}
