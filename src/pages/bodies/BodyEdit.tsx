import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getCadaverById, updateCadaver } from '../../services/body.service'
import type { Cadaver } from '../../types'
import { Card } from '../../components/common/Card'
import { ConnectionError } from '../../components/common/ConnectionError'
import { Icon } from '../../components/common/Icon'
import { isReservedSegment, RESERVED_BODY_IDS } from '../../utils/routePaths'
import toast from 'react-hot-toast'

type Step = 'entrada' | 'identificacao' | 'documentacao' | 'revisao'

export function BodyEdit() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('entrada')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [originalBody, setOriginalBody] = useState<Cadaver | null>(null)
  const [form, setForm] = useState({
    estadoIdentificacao: 'identificado',
    nome: '', idade: '', sexo: '', numeroBI: '', naturalidade: '', morada: '',
    proveniencia: '', localEspecifico: '', veiculoTransportador: '', responsavelEntrega: '',
    dataEntrada: '',
    horaEntrada: '',
    observacoes: '',
    fotografias: [] as string[],
    statusProcesso: '',
  })

  useEffect(() => {
    if (isReservedSegment(id, RESERVED_BODY_IDS)) {
      navigate('/bodies', { replace: true })
      return
    }
    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
      navigate('/bodies', { replace: true })
      return
    }
    let cancelled = false
    setLoading(true); setError(null)
    getCadaverById(id)
      .then((b) => {
        if (cancelled) return
        setOriginalBody(b)
        const entryDate = new Date(b.dataHoraEntrada)
        setForm({
          estadoIdentificacao: b.estadoIdentificacao || 'identificado',
          nome: b.nome || '',
          idade: b.idade ? String(b.idade) : '',
          sexo: b.sexo || '',
          numeroBI: b.numeroBI || '',
          naturalidade: b.naturalidade || '',
          morada: b.morada || '',
          proveniencia: b.proveniencia || '',
          localEspecifico: b.localEspecifico || '',
          veiculoTransportador: b.veiculoTransportador || '',
          responsavelEntrega: b.responsavelEntrega || '',
          dataEntrada: entryDate.toISOString().slice(0, 10),
          horaEntrada: entryDate.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }),
          observacoes: b.observacoes || '',
          fotografias: b.fotografias || [],
          statusProcesso: b.statusProcesso || 'entrada',
        })
      })
      .catch((err) => {
        if (cancelled) return
        if (err.response?.status === 429) {
          setTimeout(() => { if (!cancelled) window.location.reload() }, 1500)
          return
        }
        setError(err.response?.data?.error || 'Erro de ligação ao servidor')
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [id])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async () => {
    if (!id) return
    setSaving(true); setError(null)
    try {
      const dataHoraEntrada = new Date(`${form.dataEntrada}T${form.horaEntrada}`).toISOString()
      await updateCadaver(id, {
        dataHoraEntrada,
        proveniencia: form.proveniencia,
        localEspecifico: form.localEspecifico || undefined,
        veiculoTransportador: form.veiculoTransportador || undefined,
        responsavelEntrega: form.responsavelEntrega || undefined,
        observacoes: form.observacoes,
        estadoIdentificacao: form.estadoIdentificacao,
        nome: form.estadoIdentificacao === 'identificado' ? form.nome : undefined,
        idade: form.idade ? Number(form.idade) : undefined,
        sexo: form.sexo || undefined,
        numeroBI: form.numeroBI || undefined,
        naturalidade: form.naturalidade || undefined,
        morada: form.morada || undefined,
        fotografias: form.fotografias,
      })
      toast.success('Dados actualizados com sucesso')
      navigate(`/bodies/${id}`)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao actualizar')
    } finally { setSaving(false) }
  }

  const steps: { key: Step; label: string; icon: string }[] = [
    { key: 'entrada', label: 'Dados de Entrada', icon: 'login' },
    { key: 'identificacao', label: 'Identificação', icon: 'badge' },
    { key: 'documentacao', label: 'Documentação', icon: 'description' },
    { key: 'revisao', label: 'Revisão', icon: 'checklist' },
  ]

  const stepIndex = steps.findIndex((s) => s.key === step)

  if (loading) return <div className="animate-pulse space-y-4"><div className="h-8 bg-surface-container-high rounded w-64" /><div className="h-64 bg-surface-container-high rounded-xl" /></div>
  if (error && !originalBody) return <ConnectionError message={error} onRetry={() => setError(null)} />

  const renderStep = () => {
    switch (step) {
      case 'entrada':
        return (
          <div className="space-y-6">
            <h2 className="text-[22px] font-bold text-on-surface">Dados de Entrada</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Origem</label>
                <select name="proveniencia" value={form.proveniencia} onChange={handleChange}
                  className="w-full rounded-lg border-outline-variant bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50">
                  <option value="">Selecione</option>
                  <option>Hospital</option><option>Via Pública</option><option>Domicílio</option>
                  <option>Instituto Médico Legal</option><option>Outro</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Data de Entrada</label>
                <input type="date" name="dataEntrada" value={form.dataEntrada} onChange={handleChange}
                  className="w-full rounded-lg border-outline-variant bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Hora de Entrada</label>
                <input type="time" name="horaEntrada" value={form.horaEntrada} onChange={handleChange}
                  className="w-full rounded-lg border-outline-variant bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Responsável pela Entrega</label>
                <input name="responsavelEntrega" value={form.responsavelEntrega} onChange={handleChange} placeholder="Nome do responsável"
                  className="w-full rounded-lg border-outline-variant bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Veículo Transportador</label>
                <input name="veiculoTransportador" value={form.veiculoTransportador} onChange={handleChange} placeholder="Ex: Ambulância INEM, Viatura SIC"
                  className="w-full rounded-lg border-outline-variant bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Local Específico</label>
                <input name="localEspecifico" value={form.localEspecifico} onChange={handleChange} placeholder="Ex: Sala 3, Ala Norte"
                  className="w-full rounded-lg border-outline-variant bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-on-surface-variant mb-2">Observações</label>
              <textarea name="observacoes" value={form.observacoes} onChange={handleChange} rows={3}
                className="w-full rounded-lg border-outline-variant bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50"
                placeholder="Observações de entrada..." />
            </div>
          </div>
        )
      case 'identificacao':
        return (
          <div className="space-y-6">
            <h2 className="text-[22px] font-bold text-on-surface">Identificação do Corpo</h2>
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-2">Estado de Identificação</label>
              <div className="flex h-10 w-full max-w-sm rounded-lg bg-surface-container-high p-1">
                <label className="flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-md px-2 has-[:checked]:bg-surface-container-lowest has-[:checked]:shadow-sm has-[:checked]:text-on-surface text-on-surface-variant text-sm font-medium transition-all">
                  <span>Identificado</span>
                  <input checked={form.estadoIdentificacao === 'identificado'} onChange={() => setForm({ ...form, estadoIdentificacao: 'identificado' })} className="invisible w-0" type="radio" />
                </label>
                <label className="flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-md px-2 has-[:checked]:bg-surface-container-lowest has-[:checked]:shadow-sm has-[:checked]:text-on-surface text-on-surface-variant text-sm font-medium transition-all">
                  <span>Não Identificado</span>
                  <input checked={form.estadoIdentificacao === 'nao_identificado'} onChange={() => setForm({ ...form, estadoIdentificacao: 'nao_identificado' })} className="invisible w-0" type="radio" />
                </label>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <div><label className="block text-sm font-medium mb-2">Nome Completo</label><input name="nome" value={form.nome} onChange={handleChange} disabled={form.estadoIdentificacao !== 'identificado'} className="w-full rounded-lg border-outline-variant bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50 disabled:bg-surface-container-high" placeholder="Insira o nome completo" /></div>
              <div><label className="block text-sm font-medium mb-2">Idade Aproximada</label><input name="idade" type="number" value={form.idade} onChange={handleChange} className="w-full rounded-lg border-outline-variant bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" placeholder="Ex: 45" /></div>
              <div><label className="block text-sm font-medium mb-2">Sexo</label><select name="sexo" value={form.sexo} onChange={handleChange} className="w-full rounded-lg border-outline-variant bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50"><option value="">Selecione</option><option>Masculino</option><option>Feminino</option><option>Indeterminado</option></select></div>
              <div><label className="block text-sm font-medium mb-2">Número de BI</label><input name="numeroBI" value={form.numeroBI} onChange={handleChange} className="w-full rounded-lg border-outline-variant bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" placeholder="Nº de BI" /></div>
              <div><label className="block text-sm font-medium mb-2">Naturalidade</label><input name="naturalidade" value={form.naturalidade} onChange={handleChange} placeholder="Naturalidade" className="w-full rounded-lg border-outline-variant bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" /></div>
              <div className="md:col-span-2"><label className="block text-sm font-medium mb-2">Morada</label><input name="morada" value={form.morada} onChange={handleChange} placeholder="Morada completa" className="w-full rounded-lg border-outline-variant bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" /></div>
            </div>
          </div>
        )
      case 'documentacao':
        return (
          <div className="space-y-6">
            <h2 className="text-[22px] font-bold text-on-surface">Documentação</h2>
            <div className="border-2 border-dashed border-outline-variant rounded-lg p-8 text-center">
              <Icon name="cloud_upload" className="text-4xl text-on-surface-variant mb-2" />
              <p className="text-sm text-on-surface-variant mb-1">Arraste ficheiros aqui ou clique para selecionar</p>
              <p className="text-xs text-on-surface-variant mb-4">Fotos, documentos, relatórios (PDF, JPG, PNG)</p>
              <label className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg cursor-pointer hover:bg-primary/90">
                <Icon name="add" className="text-lg" /><span className="text-sm">Adicionar Ficheiros</span>
                <input type="file" multiple className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files || [])
                    setForm({ ...form, fotografias: [...form.fotografias, ...files.map((f) => f.name)] })
                  }} />
              </label>
            </div>
            {form.fotografias.length > 0 && (
              <div className="space-y-2">{form.fotografias.map((d, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-outline-variant">
                  <div className="flex items-center gap-3"><Icon name="description" className="text-on-surface-variant" /><span className="text-sm text-on-surface">{d}</span></div>
                  <button onClick={() => setForm({ ...form, fotografias: form.fotografias.filter((_, j) => j !== i) })} className="text-red-500 text-sm">Remover</button>
                </div>
              ))}</div>
            )}
          </div>
        )
      case 'revisao':
        return (
          <div className="space-y-6">
            <h2 className="text-[22px] font-bold text-on-surface">Revisão do Registo</h2>
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-primary/30 dark:border-primary/30 rounded-lg p-4">
              <p className="text-sm text-blue-700 dark:text-blue-300 flex items-center gap-2">
                <Icon name="info" className="text-lg" />
                Reveja os dados antes de confirmar a actualização.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg border border-outline-variant">
                <h3 className="text-sm font-semibold mb-3">Dados de Entrada</h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between"><dt className="text-on-surface-variant">Origem</dt><dd>{form.proveniencia || '-'}</dd></div>
                  <div className="flex justify-between"><dt className="text-on-surface-variant">Data</dt><dd>{form.dataEntrada}</dd></div>
                  <div className="flex justify-between"><dt className="text-on-surface-variant">Hora</dt><dd>{form.horaEntrada}</dd></div>
                  <div className="flex justify-between"><dt className="text-on-surface-variant">Responsável Entrega</dt><dd>{form.responsavelEntrega || '-'}</dd></div>
                  <div className="flex justify-between"><dt className="text-on-surface-variant">Veículo</dt><dd>{form.veiculoTransportador || '-'}</dd></div>
                  <div className="flex justify-between"><dt className="text-on-surface-variant">Local Específico</dt><dd>{form.localEspecifico || '-'}</dd></div>
                  <div className="flex justify-between"><dt className="text-on-surface-variant">Observações</dt><dd>{form.observacoes || '-'}</dd></div>
                </dl>
              </div>
              <div className="p-4 rounded-lg border border-outline-variant">
                <h3 className="text-sm font-semibold mb-3">Identificação</h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between"><dt className="text-on-surface-variant">Estado</dt><dd>{form.estadoIdentificacao === 'identificado' ? 'Identificado' : 'Não Identificado'}</dd></div>
                  <div className="flex justify-between"><dt className="text-on-surface-variant">Nome</dt><dd>{form.nome || '-'}</dd></div>
                  <div className="flex justify-between"><dt className="text-on-surface-variant">Idade</dt><dd>{form.idade || '-'}</dd></div>
                  <div className="flex justify-between"><dt className="text-on-surface-variant">Sexo</dt><dd>{form.sexo || '-'}</dd></div>
                  <div className="flex justify-between"><dt className="text-on-surface-variant">Número BI</dt><dd>{form.numeroBI || '-'}</dd></div>
                  <div className="flex justify-between"><dt className="text-on-surface-variant">Naturalidade</dt><dd>{form.naturalidade || '-'}</dd></div>
                  <div className="flex justify-between"><dt className="text-on-surface-variant">Morada</dt><dd>{form.morada || '-'}</dd></div>
                </dl>
              </div>
              <div className="p-4 rounded-lg border border-outline-variant">
                <h3 className="text-sm font-semibold mb-3">Documentação</h3>
                <p className="text-sm text-on-surface-variant">{form.fotografias.length} ficheiro(s) anexado(s)</p>
              </div>
            </div>
          </div>
        )
    }
  }

  const canNext = () => {
    if (step === 'entrada') return form.proveniencia && form.dataEntrada
    return true
  }

  return (
    <>
      <div className="flex flex-wrap justify-between gap-3 mb-8">
        <div className="flex items-center gap-4">
          <Link to={`/bodies/${id}`} className="text-on-surface-variant hover:text-on-surface">
            <Icon name="arrow_back" className="text-3xl" />
          </Link>
          <div>
            <p className="text-on-surface text-4xl font-black leading-tight tracking-[-0.033em]">Editar Corpo</p>
            {originalBody && <p className="text-on-surface-variant text-sm mt-1 font-mono">{originalBody.idUnicoNacional}</p>}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-0 mb-8 bg-surface-container-lowest rounded-lg p-1 shadow-sm border border-outline-variant">
        {steps.map((s, i) => (
          <button key={s.key} onClick={() => { if (i < stepIndex) setStep(s.key) }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium rounded-md transition-all ${step === s.key ? 'bg-primary text-white shadow-sm' : i < stepIndex ? 'text-primary hover:bg-blue-50' : 'text-on-surface-variant hover:text-on-surface-variant'}`}>
            <Icon name={s.icon} className="text-lg" />
            <span className="hidden sm:inline">{s.label}</span>
          </button>
        ))}
      </div>

      <Card>
        <div className="p-6">{renderStep()}</div>
        <div className="flex justify-between items-center p-6 bg-surface-container-high rounded-b-xl border-t border-outline-variant">
          <button type="button" onClick={() => {
            if (stepIndex > 0) setStep(steps[stepIndex - 1].key)
            else navigate(`/bodies/${id}`)
          }}
            className="flex items-center gap-2 px-6 h-11 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low text-base font-medium transition-colors">
            {stepIndex > 0 ? <><Icon name="arrow_back" />Anterior</> : 'Cancelar'}
          </button>
          <button type="button" onClick={() => {
            if (stepIndex < steps.length - 1) setStep(steps[stepIndex + 1].key)
            else handleSubmit()
          }} disabled={(step !== 'revisao' && !canNext()) || saving}
            className="flex items-center gap-2 px-8 h-11 rounded-lg bg-primary text-white text-base font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
            {saving ? 'A guardar...' : step === 'revisao' ? 'Guardar Alterações' : <><span className="hidden sm:inline">Seguinte</span><Icon name="arrow_forward" /></>}
          </button>
        </div>
      </Card>
    </>
  )
}

