import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { api } from '../../services/api'
import { Card } from '../../components/common/Card'
import { Modal } from '../../components/common/Modal'
import { Icon } from '../../components/common/Icon'
import toast from 'react-hot-toast'

const TABS = [
  { key: 'profile', label: 'Perfil', icon: 'person' },
  { key: 'morgue', label: 'Morgue', icon: 'domain' },
  { key: 'system', label: 'Sistema', icon: 'settings' },
  { key: 'appearance', label: 'Aparência', icon: 'palette' },
]

export function Settings() {
  const user = useAuthStore((s) => s.user)
  const [activeTab, setActiveTab] = useState('profile')
  const [name, setName] = useState(user?.fullName || '')
  const [email, setEmail] = useState(user?.email || '')
  const [saving, setSaving] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [passForm, setPassForm] = useState({ current: '', newPass: '', confirm: '' })

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setSaving(true)
    try {
      await api.put('/usuarios/morgue/' + user.id, { fullName: name, email })
      toast.success('Perfil atualizado')
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erro ao atualizar')
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passForm.newPass !== passForm.confirm) {
      toast.error('As senhas não coincidem')
      return
    }
    if (passForm.newPass.length < 6) {
      toast.error('A senha deve ter pelo menos 6 caracteres')
      return
    }
    try {
      await api.put('/usuarios/morgue/' + user?.id, { password: passForm.newPass })
      toast.success('Senha alterada com sucesso')
      setShowPasswordModal(false)
      setPassForm({ current: '', newPass: '', confirm: '' })
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erro')
    }
  }

  return (
    <>
      <h1 className="text-gray-900 dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">Configurações</h1>
      <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 mb-6">Gerir as suas preferências e configurações do sistema</p>

      <div className="flex gap-1 mb-6 border-b border-gray-200 dark:border-gray-700">
        {TABS.map((tab) => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}>
            <Icon name={tab.icon} className="text-lg" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">O Meu Perfil</h2>
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Username</label>
                  <input disabled value={user?.username || ''}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Nome Completo</label>
                  <input value={name} onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Função</label>
                  <input disabled value={user?.role || ''}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm" />
                </div>
                <div className="flex gap-3">
                  <button type="submit" disabled={saving}
                    className="px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary/90 disabled:opacity-50">
                    {saving ? 'A guardar...' : 'Guardar Alterações'}
                  </button>
                  <button type="button" onClick={() => setShowPasswordModal(true)}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                    Alterar Senha
                  </button>
                </div>
              </form>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'morgue' && (
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">Informações da Morgue</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Nome</label>
                <p className="text-sm font-medium">Morgue</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Morada</label>
                <p className="text-sm text-gray-500">Em breve</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Contacto</label>
                <p className="text-sm text-gray-500">Em breve</p>
              </div>
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold mb-3">Configurações da Morgue</h3>
                {[
                  { label: 'Horário de Funcionamento', desc: 'Definir horário de atendimento' },
                  { label: 'Capacidade Máxima', desc: 'Limite de corpos por câmara' },
                  { label: 'Responsável', desc: 'Nome do responsável técnico' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-gray-400">{item.desc}</p>
                    </div>
                    <span className="text-xs text-gray-400">Em breve</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'system' && user?.role === 'admin' && (
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">Configurações do Sistema</h2>
            <div className="space-y-3">
              {[
                { label: 'Notificações', desc: 'Alertas de temperatura e ocupação das câmaras', icon: 'notifications' },
                { label: 'Segurança', desc: 'Política de senhas, bloqueio por inatividade e sessões', icon: 'security' },
                { label: 'Integrações', desc: 'APIs externas, serviços de terceiros e webhooks', icon: 'api' },
                { label: 'Logs', desc: 'Nível de logging e retenção de auditoria', icon: 'database' },
                { label: 'Backup', desc: 'Agendamento de backups e exportação de dados', icon: 'backup' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-4 py-3 border-b border-gray-100 dark:border-gray-700 last:border-0">
                  <Icon name={item.icon} className="text-2xl text-gray-400" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-gray-400">{item.desc}</p>
                  </div>
                  <span className="text-xs text-gray-400">Em breve</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'appearance' && (
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">Aparência</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Tema</label>
                <div className="flex gap-3">
                  {[
                    { key: 'light', label: 'Claro', icon: 'light_mode' },
                    { key: 'dark', label: 'Escuro', icon: 'dark_mode' },
                    { key: 'system', label: 'Sistema', icon: 'settings_brightness' },
                  ].map((t) => (
                    <button key={t.key} className="flex items-center gap-2 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm">
                      <Icon name={t.icon} className="text-lg" />
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Idioma</label>
                <select className="w-full max-w-xs border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800">
                  <option>Português (Portugal)</option>
                  <option>English (US)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Compactar Menu Lateral</label>
                <div className="flex items-center gap-3">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                  <span className="text-xs text-gray-500">Reduzir ícones do menu lateral</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'system' && user?.role !== 'admin' && (
        <Card><div className="p-6"><p className="text-sm text-gray-500">Apenas administradores podem aceder às configurações do sistema.</p></div></Card>
      )}

      <Modal open={showPasswordModal} onClose={() => setShowPasswordModal(false)} title="Alterar Senha">
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Senha Atual</label>
            <input type="password" required value={passForm.current} onChange={(e) => setPassForm({ ...passForm, current: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Nova Senha</label>
            <input type="password" required value={passForm.newPass} onChange={(e) => setPassForm({ ...passForm, newPass: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Confirmar Nova Senha</label>
            <input type="password" required value={passForm.confirm} onChange={(e) => setPassForm({ ...passForm, confirm: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowPasswordModal(false)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg">Alterar</button>
          </div>
        </form>
      </Modal>
    </>
  )
}
