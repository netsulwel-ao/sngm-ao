import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createCadaver } from '../../services/body.service'
import type { Cadaver } from '../../types'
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

  const [form, setForm] = useState({
    estadoIdentificacao: 'identificado',
    nome: '', idade: '', sexo: '', numeroBI: '', naturalidade: '', morada: '',
    proveniencia: '', localEspecifico: '', veiculoTransportador: '', responsavelEntrega: '',
    dataEntrada: new Date().toISOString().slice(0, 10),
    horaEntrada: new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }),
    observacoes: '',
    fotografias: [] as string[],
  })
  const [successBody, setSuccessBody] = useState<Cadaver | null>(null)



  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }



  const handleSubmit = async () => {
    setLoading(true); setError(null)
    try {
      // Combine date and time into ISO string
      const dataHoraEntrada = new Date(`${form.dataEntrada}T${form.horaEntrada}`).toISOString()
      
      console.log('[BodyEntry] SUBMITTING form values:', { proveniencia: form.proveniencia, dataHoraEntrada })
      const body = await createCadaver({
        dataHoraEntrada,
        proveniencia: form.proveniencia,
        localEspecifico: form.localEspecifico || undefined,
        veiculoTransportador: form.veiculoTransportador || undefined,
        responsavelEntrega: form.responsavelEntrega || undefined,
        observacoes: form.observacoes,
        statusProcesso: 'entrada',
        estadoIdentificacao: form.estadoIdentificacao,
        nome: form.estadoIdentificacao === 'identificado' ? form.nome : undefined,
        idade: form.idade ? Number(form.idade) : undefined,
        sexo: form.sexo || undefined,
        numeroBI: form.numeroBI || undefined,
        naturalidade: form.naturalidade || undefined,
        morada: form.morada || undefined,
        fotografias: form.fotografias,
      })
      console.log('[BodyEntry] body created:', { id: body.id, idUnicoNacional: body.idUnicoNacional })
      toast.success('Corpo registado com sucesso')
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
            <h2 className="text-[22px] font-bold text-on-surface">Dados de Entrada</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Origem</label>
                <select name="proveniencia" value={form.proveniencia} onChange={handleChange}
                  className="w-full border border-outline-variant rounded-lg bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50">
                  <option value="">Selecione</option>
                  <option>Hospital</option><option>Via Pública</option><option>Domicílio</option>
                  <option>Instituto Médico Legal</option><option>Outro</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Data de Entrada</label>
                <input type="date" name="dataEntrada" value={form.dataEntrada} onChange={handleChange}
                  className="w-full border border-outline-variant rounded-lg bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Hora de Entrada</label>
                <input type="time" name="horaEntrada" value={form.horaEntrada} onChange={handleChange}
                  className="w-full border border-outline-variant rounded-lg bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Responsável pela Entrega</label>
                <input name="responsavelEntrega" value={form.responsavelEntrega} onChange={handleChange} placeholder="Nome do responsável"
                  className="w-full border border-outline-variant rounded-lg bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Veículo Transportador</label>
                <input name="veiculoTransportador" value={form.veiculoTransportador} onChange={handleChange} placeholder="Ex: Ambulância INEM, Viatura SIC"
                  className="w-full border border-outline-variant rounded-lg bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-2">Local Específico</label>
                <input name="localEspecifico" value={form.localEspecifico} onChange={handleChange} placeholder="Ex: Sala 3, Ala Norte"
                  className="w-full border border-outline-variant rounded-lg bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" />
              </div>
            </div>



            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-on-surface-variant mb-2">Observações</label>
              <textarea name="observacoes" value={form.observacoes} onChange={handleChange} rows={3}
                className="w-full border border-outline-variant rounded-lg bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50"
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
              <div><label className="block text-sm font-medium mb-2">Nome Completo</label><input name="nome" value={form.nome} onChange={handleChange} disabled={form.estadoIdentificacao !== 'identificado'} className="w-full border border-outline-variant rounded-lg bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50 disabled:bg-surface-container-high" placeholder="Insira o nome completo" /></div>
              <div><label className="block text-sm font-medium mb-2">Idade Aproximada</label><input name="idade" type="number" value={form.idade} onChange={handleChange} className="w-full border border-outline-variant rounded-lg bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" placeholder="Ex: 45" /></div>
              <div><label className="block text-sm font-medium mb-2">Sexo</label><select name="sexo" value={form.sexo} onChange={handleChange} className="w-full border border-outline-variant rounded-lg bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50"><option value="">Selecione</option><option>Masculino</option><option>Feminino</option><option>Indeterminado</option></select></div>
              <div><label className="block text-sm font-medium mb-2">Número de BI</label><input name="numeroBI" value={form.numeroBI} onChange={handleChange} className="w-full border border-outline-variant rounded-lg bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" placeholder="Nº de BI" /></div>
              <div><label className="block text-sm font-medium mb-2">Nacionalidade</label><input placeholder="Nacionalidade" className="w-full border border-outline-variant rounded-lg bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" /></div>
              <div><label className="block text-sm font-medium mb-2">Naturalidade</label><input name="naturalidade" value={form.naturalidade} onChange={handleChange} placeholder="Naturalidade" className="w-full border border-outline-variant rounded-lg bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" /></div>
              <div className="md:col-span-2"><label className="block text-sm font-medium mb-2">Morada</label><input name="morada" value={form.morada} onChange={handleChange} placeholder="Morada completa" className="w-full border border-outline-variant rounded-lg bg-surface-container-lowest focus:ring-primary/50 focus:border-primary/50" /></div>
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
              <label className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg cursor-pointer hover:bg-primary/90">
                <Icon name="add" className="text-lg" /><span className="text-sm">Adicionar Ficheiros</span>
                <input type="file" multiple className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files || [])
                    // For now, just store file names, in real app you'd upload to storage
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
            <div className="bg-primary/10 border border-primary/30 rounded-lg p-4">
              <p className="text-sm text-primary flex items-center gap-2">
                <Icon name="info" className="text-lg" />
                Reveja os dados antes de confirmar o registo de entrada do corpo.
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
        <p className="text-on-surface text-4xl font-black leading-tight tracking-[-0.033em]">Registo de Entrada</p>
      </div>

      <div className="flex items-center gap-0 mb-8 bg-surface-container-lowest rounded-lg p-1 shadow-sm border border-outline-variant">
        {steps.map((s, i) => (
          <button key={s.key} onClick={() => { if (i < stepIndex) setStep(s.key) }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium rounded-md transition-all ${step === s.key ? 'bg-primary text-on-primary shadow-sm' : i < stepIndex ? 'text-primary hover:bg-primary/10' : 'text-on-surface-variant hover:text-on-surface-variant'}`}>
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
            else navigate('/bodies')
          }}
            className="flex items-center gap-2 px-6 h-11 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low text-base font-medium transition-colors">
            {stepIndex > 0 ? <><Icon name="arrow_back" />Anterior</> : 'Cancelar'}
          </button>
          <button type="button" onClick={() => {
            if (stepIndex < steps.length - 1) setStep(steps[stepIndex + 1].key)
            else handleSubmit()
          }} disabled={(step !== 'revisao' && !canNext()) || loading}
            className="flex items-center gap-2 px-8 h-11 rounded-lg bg-primary text-on-primary text-base font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
            {loading ? 'A salvar...' : step === 'revisao' ? 'Confirmar Registo' : <><span className="hidden sm:inline">Seguinte</span><Icon name="arrow_forward" /></>}
          </button>
        </div>
      </Card>

      <Modal open={!!successBody} onClose={() => setSuccessBody(null)} title="" size="sm">
        <div className="text-center space-y-6">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-status-available/20 flex items-center justify-center">
              <Icon name="check_circle" className="text-4xl text-status-available" />
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold text-on-surface">Corpo registado com sucesso!</h2>
            {successBody && (
              <p className="text-3xl font-mono font-bold text-primary mt-2">{successBody.idUnicoNacional}</p>
            )}
          </div>
          <div className="flex flex-col gap-3">
            <button onClick={() => successBody && navigate(`/bodies/${successBody.id}`)}
              className="w-full px-4 py-2.5 bg-primary text-on-primary rounded-lg font-medium hover:bg-primary/90">
              Ver Detalhes
            </button>
            <button onClick={() => window.location.reload()}
              className="w-full px-4 py-2.5 border border-outline-variant rounded-lg font-medium hover:bg-surface-container-low">
              Registrar Novo Corpo
            </button>
            <button onClick={() => navigate('/')}
              className="w-full px-4 py-2.5 text-sm text-on-surface-variant hover:text-on-surface">
              Voltar ao Dashboard
            </button>
          </div>
        </div>
      </Modal>
    </>
  )
}

