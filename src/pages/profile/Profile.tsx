import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { api } from '../../services/api'
import { Card } from '../../components/common/Card'
import { Modal } from '../../components/common/Modal'
import { Icon } from '../../components/common/Icon'
import toast from 'react-hot-toast'

export function Profile() {
  const user = useAuthStore((s) => s.user)
  const [name, setName] = useState(user?.fullName || user?.nome || '')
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
    <div>
      <h1 className="text-on-surface text-4xl font-black leading-tight tracking-[-0.033em]">O Meu Perfil</h1>
      <p className="text-on-surface-variant text-sm mt-1 mb-6">Gerir as suas informações pessoais e segurança</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">Informações Pessoais</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1">Username</label>
                <input disabled value={user?.username || ''}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1">Nome Completo</label>
                <input value={name} onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1">Função</label>
                <input disabled value={user?.perfil || user?.role || ''}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm" />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={saving}
                  className="px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary/90 disabled:opacity-50">
                  {saving ? 'A guardar...' : 'Guardar Alterações'}
                </button>
                <button type="button" onClick={() => setShowPasswordModal(true)}
                  className="px-4 py-2 border border-outline-variant rounded-lg text-sm text-on-surface hover:bg-surface-container-low">
                  Alterar Senha
                </button>
              </div>
            </form>
          </div>
        </Card>

        <Card>
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">Informações da Conta</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-primary-container/10 rounded-lg border border-primary-fixed-dim">
                <div className="w-14 h-14 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container font-bold text-xl">
                  {(user?.fullName || user?.nome || user?.email || 'U').charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-bold text-primary">{user?.fullName || user?.nome || 'Utilizador'}</p>
                  <p className="text-xs text-on-surface-variant">{user?.email || ''}</p>
                </div>
              </div>
              {[
                { label: 'MFA', value: user?.mfaAtivo ? 'Ativo' : 'Inativo', icon: 'security' },
                { label: 'Último Acesso', value: user?.ultimoAcesso || user?.lastLogin ? new Date(user.ultimoAcesso || user.lastLogin!).toLocaleString('pt-PT') : 'Nunca', icon: 'history' },
                { label: 'Morgue ID', value: user?.morgueId || '-', icon: 'domain' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between py-3 border-b border-outline-variant last:border-0">
                  <div className="flex items-center gap-3">
                    <Icon name={item.icon} className="text-lg text-on-surface-variant" />
                    <span className="text-sm">{item.label}</span>
                  </div>
                  <span className="text-xs text-on-surface-variant">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <Modal open={showPasswordModal} onClose={() => setShowPasswordModal(false)} title="Alterar Senha">
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-1">Senha Atual</label>
            <input type="password" required value={passForm.current}
              onChange={(e) => setPassForm({ ...passForm, current: e.target.value })}
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-1">Nova Senha</label>
            <input type="password" required value={passForm.newPass}
              onChange={(e) => setPassForm({ ...passForm, newPass: e.target.value })}
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-1">Confirmar Nova Senha</label>
            <input type="password" required value={passForm.confirm}
              onChange={(e) => setPassForm({ ...passForm, confirm: e.target.value })}
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowPasswordModal(false)}
              className="px-4 py-2 text-sm border border-outline-variant rounded-lg">Cancelar</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary text-white rounded-lg">Alterar</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}