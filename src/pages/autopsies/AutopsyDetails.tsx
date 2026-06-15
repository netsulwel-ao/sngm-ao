import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getAutopsyById, updateAutopsy, addAutopsyReport, addAutopsyAddendum } from '../../services/autopsy.service'
import { isReservedSegment, RESERVED_AUTOPSY_IDS } from '../../utils/routePaths'
import type { Autopsy } from '../../types'
import { useAuthStore } from '../../store/authStore'
import { Card } from '../../components/common/Card'
import { Modal } from '../../components/common/Modal'
import { ConnectionError } from '../../components/common/ConnectionError'
import { StatusBadge } from '../../components/common/StatusBadge'
import { Icon } from '../../components/common/Icon'
import toast from 'react-hot-toast'

export function AutopsyDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const isMedico = user?.perfil === 'Administrador Nacional' || user?.role === 'medico' || user?.role === 'admin'

  const [autopsy, setAutopsy] = useState<Autopsy | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showReport, setShowReport] = useState(false)
  const [showAddendum, setShowAddendum] = useState(false)
  const [addendumContent, setAddendumContent] = useState('')
  const [editField, setEditField] = useState<string | null>(null)
  const [editValues, setEditValues] = useState({
    externalExam: '',
    internalExam: '',
    complementaryExams: '',
    causeOfDeath: '',
    conclusion: '',
  })
  const [reportForm, setReportForm] = useState({ findings: '', causeOfDeath: '', observations: '' })

  const fetchData = () => {
    if (!id) return; setLoading(true); setError(null)
    getAutopsyById(id).then((a) => {
      setAutopsy(a)
      setEditValues({
        externalExam: a.report?.findings || '',
        internalExam: a.report?.findings || '',
        complementaryExams: a.report?.observations || '',
        causeOfDeath: a.report?.causeOfDeath || '',
        conclusion: a.report?.conclusion || '',
      })
    }).catch((err) => setError(err.response?.data?.error || 'Erro de ligação')).finally(() => setLoading(false))
  }

  useEffect(() => {
    if (isReservedSegment(id, RESERVED_AUTOPSY_IDS)) {
      const target =
        id === 'agenda' ? '/autopsies?view=agenda'
        : id === 'realizar' ? '/autopsies?status=em_andamento'
        : id === 'minhas' ? '/autopsies?minhas=1'
        : '/autopsies?acao=agendar'
      navigate(target, { replace: true })
      return
    }
    fetchData()
  }, [id])

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault(); if (!id) return
    try {
      await addAutopsyReport(id, reportForm)
      toast.success('Relatório adicionado'); setShowReport(false); fetchData()
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erro') }
  }

  const handleAddendum = async (e: React.FormEvent) => {
    e.preventDefault(); if (!id) return
    try {
      await addAutopsyAddendum(id, { content: addendumContent })
      toast.success('Adenda adicionada'); setShowAddendum(false); setAddendumContent(''); fetchData()
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erro') }
  }

  const handleUpdateStatus = async (status: string) => {
    if (!id) return
    try { await updateAutopsy(id, { status: status as any }); toast.success('Estado atualizado'); fetchData() }
    catch (err: any) { toast.error(err.response?.data?.error || 'Erro') }
  }

  const handleSaveField = async (field: string) => {
    if (!id) return
    try {
      const payload: any = {}
      if (field === 'causeOfDeath') payload.causeOfDeath = editValues.causeOfDeath
      else if (field === 'conclusion') payload.conclusion = editValues.conclusion
      else {
        payload.report = {}
        if (field === 'externalExam') payload.report.findings = editValues.externalExam
        if (field === 'complementaryExams') payload.report.observations = editValues.complementaryExams
      }
      await updateAutopsy(id, payload)
      setEditField(null)
      toast.success('Campo atualizado')
      fetchData()
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erro') }
  }

  if (error) return <ConnectionError message={error} onRetry={fetchData} />
  if (loading || !autopsy) return <div className="animate-pulse space-y-6"><div className="h-8 bg-surface-container-high rounded w-64" /><div className="h-64 bg-surface-container-high rounded-xl" /></div>

  const report = autopsy.report
  const statusTransitions: Record<string, { next: string; label: string; color: string }[]> = {
    agendada: [{ next: 'em_andamento', label: 'Iniciar Autópsia', color: 'bg-yellow-600 hover:bg-yellow-700' }],
    em_andamento: [{ next: 'concluida', label: 'Concluir Autópsia', color: 'bg-green-600 hover:bg-green-700' }],
    concluida: [{ next: 'revista', label: 'Revisar', color: 'bg-blue-600 hover:bg-blue-700' }],
  }

  const sections = [
    { key: 'externalExam', title: 'Exame Externo', icon: 'visibility', content: editValues.externalExam || 'Nenhum dado registado' },
    { key: 'internalExam', title: 'Exame Interno', icon: 'biotech', content: editValues.internalExam || 'Nenhum dado registado' },
    { key: 'complementaryExams', title: 'Exames Complementares', icon: 'science', content: editValues.complementaryExams || 'Nenhum dado registado' },
    { key: 'causeOfDeath', title: 'Causa da Morte', icon: 'personal_injury', content: editValues.causeOfDeath || 'Não determinada', highlight: true },
    { key: 'conclusion', title: 'Conclusão', icon: 'summarize', content: editValues.conclusion || 'Pendente' },
  ]

  return (
    <>
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div>
          <button onClick={() => navigate('/autopsies')} className="text-sm text-on-surface-variant hover:text-primary mb-2 flex items-center gap-1">
            <Icon name="arrow_back" className="text-base" />Voltar
          </button>
          <h1 className="text-on-surface text-2xl font-bold">Autópsia</h1>
          <p className="text-on-surface-variant text-sm flex items-center gap-2 mt-1">
            <StatusBadge status={autopsy.status} /> · {autopsy.scheduledDate ? new Date(autopsy.scheduledDate).toLocaleDateString('pt-PT') : 'Sem data'}
          </p>
        </div>
        <div className="flex gap-2">
          {!report && isMedico && (
            <button onClick={() => setShowReport(true)} className="px-3 py-1.5 bg-primary text-white rounded-lg text-sm hover:bg-primary/90">Criar Relatório</button>
          )}
          {statusTransitions[autopsy.status]?.map((t) => (
            isMedico && <button key={t.next} onClick={() => handleUpdateStatus(t.next)} className={`px-3 py-1.5 text-white rounded-lg text-sm ${t.color}`}>{t.label}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
        <Card><div className="p-4"><p className="text-on-surface-variant text-xs uppercase tracking-wide">Corpo</p><p className="text-sm font-semibold mt-1 font-mono">{autopsy.bodyId?.slice(-8) || '-'}</p></div></Card>
        <Card><div className="p-4"><p className="text-on-surface-variant text-xs uppercase tracking-wide">Estado</p><p className="mt-1"><StatusBadge status={autopsy.status} /></p></div></Card>
        <Card><div className="p-4"><p className="text-on-surface-variant text-xs uppercase tracking-wide">Médico</p><p className="text-sm font-semibold mt-1">{autopsy.doctorId || '-'}</p></div></Card>
        <Card><div className="p-4"><p className="text-on-surface-variant text-xs uppercase tracking-wide">Solicitante</p><p className="text-sm font-semibold mt-1">{autopsy.doctorId || '-'}</p></div></Card>
      </div>

      <div className="space-y-4">
        {sections.map((sec) => (
          <Card key={sec.key}>
            <div className={`p-5 ${sec.highlight ? 'border-l-4 border-error' : ''}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Icon name={sec.icon} className={`text-xl ${sec.highlight ? 'text-red-500' : 'text-primary'}`} />
                  <h3 className="font-semibold text-on-surface">{sec.title}</h3>
                </div>
                {isMedico && report && (
                  <button onClick={() => setEditField(editField === sec.key ? null : sec.key)}
                    className="text-sm text-primary hover:underline">
                    {editField === sec.key ? 'Fechar' : 'Editar'}
                  </button>
                )}
              </div>
              {editField === sec.key ? (
                <div className="space-y-3">
                  <textarea value={(editValues as any)[sec.key]} onChange={(e) => setEditValues({ ...editValues, [sec.key]: e.target.value })}
                    className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm min-h-[100px]" />
                  <div className="flex justify-end gap-2">
                    <button onClick={() => { setEditField(null); fetchData() }} className="px-3 py-1.5 text-sm border border-outline-variant rounded-lg">Cancelar</button>
                    <button onClick={() => handleSaveField(sec.key)} className="px-3 py-1.5 text-sm bg-primary text-white rounded-lg hover:bg-primary/90">Salvar</button>
                  </div>
                </div>
              ) : (
                <div className={`text-sm ${sec.highlight ? 'font-semibold text-on-surface text-base' : 'text-on-surface'} whitespace-pre-wrap`}>
                  {sec.content}
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-4">
        <Card>
          <div className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Icon name="description" className="text-xl text-primary" />
                <h3 className="font-semibold text-on-surface">Relatório Médico</h3>
              </div>
            </div>
            {!report ? (
              <div className="text-center py-6 text-on-surface-variant">
                <Icon name="description" className="text-4xl mb-2" />
                <p>Nenhum relatório registado</p>
                {isMedico && <p className="text-sm mt-1">Clique em "Criar Relatório" para adicionar</p>}
              </div>
            ) : (
              <div className="space-y-3">
                <div><p className="text-xs text-on-surface-variant uppercase">Achados</p><p className="text-sm mt-1 whitespace-pre-wrap">{report.findings}</p></div>
                {report.causeOfDeath && (
                  <div className="bg-error/10 dark:bg-error/20 border border-error dark:border-error rounded-lg p-3">
                    <p className="text-xs text-error uppercase font-medium">Causa da Morte</p>
                    <p className="text-base font-semibold text-on-surface mt-1">{report.causeOfDeath}</p>
                  </div>
                )}
                {report.observations && <div><p className="text-xs text-on-surface-variant uppercase">Observações</p><p className="text-sm mt-1 whitespace-pre-wrap">{report.observations}</p></div>}
              </div>
            )}
          </div>
        </Card>
      </div>

      {report && report.addendums && report.addendums.length > 0 && (
        <Card>
          <div className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Icon name="note_add" className="text-xl text-primary" />
                <h3 className="font-semibold text-on-surface">Adendas ({report.addendums.length})</h3>
              </div>
              {isMedico && (
                <button onClick={() => setShowAddendum(true)} className="flex items-center gap-1 text-sm text-primary hover:underline">
                  <Icon name="add" className="text-base" />Adicionar
                </button>
              )}
            </div>
            <div className="space-y-3">
              {report.addendums.map((ad, i) => (
                <div key={i} className="border-l-4 border-primary pl-4 py-2 bg-surface-container-low rounded-r-lg">
                  <p className="text-xs text-on-surface-variant">{ad.addedAt ? new Date(ad.addedAt).toLocaleString('pt-PT') : ''} · {ad.addedBy || '-'}</p>
                  <p className="text-sm text-on-surface mt-1 whitespace-pre-wrap">{ad.content}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {!report?.addendums?.length && isMedico && report && (
        <div className="flex justify-end mt-2">
          <button onClick={() => setShowAddendum(true)}
            className="flex items-center gap-1 px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary/90">
            <Icon name="add" className="text-base" />Adicionar Adenda
          </button>
        </div>
      )}

      <Modal open={showReport} onClose={() => setShowReport(false)} title="Criar Relatório Médico">
        <form onSubmit={handleReport} className="space-y-4">
          <div><label className="block text-sm font-medium mb-1">Achados</label><textarea rows={4} value={reportForm.findings} onChange={(e) => setReportForm({ ...reportForm, findings: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" placeholder="Exame externo, interno, etc." /></div>
          <div><label className="block text-sm font-medium mb-1">Causa da Morte</label><input value={reportForm.causeOfDeath} onChange={(e) => setReportForm({ ...reportForm, causeOfDeath: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" placeholder="Causa determinada" /></div>
          <div><label className="block text-sm font-medium mb-1">Observações</label><textarea rows={3} value={reportForm.observations} onChange={(e) => setReportForm({ ...reportForm, observations: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" placeholder="Observações adicionais" /></div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowReport(false)} className="px-4 py-2 text-sm border border-outline-variant rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg">Salvar Relatório</button>
          </div>
        </form>
      </Modal>

      <Modal open={showAddendum} onClose={() => setShowAddendum(false)} title="Adicionar Adenda">
        <form onSubmit={handleAddendum} className="space-y-4">
          <div><label className="block text-sm font-medium mb-1">Conteúdo *</label><textarea required rows={4} value={addendumContent} onChange={(e) => setAddendumContent(e.target.value)} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" placeholder="Informação adicional ao relatório..." /></div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowAddendum(false)} className="px-4 py-2 text-sm border border-outline-variant rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg">Adicionar</button>
          </div>
        </form>
      </Modal>
    </>
  )
}

