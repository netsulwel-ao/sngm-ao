import { useNavigate } from 'react-router-dom'
import { useThemeStore } from '../../store/themeStore'
import { useAuthStore } from '../../store/authStore'
import { ROLE_LABELS } from '../../utils/constants'
import { Icon } from '../common/Icon'

interface TopbarProps {
  title: string
  subtitle?: string
}

export function Topbar({ title, subtitle }: TopbarProps) {
  const navigate = useNavigate()
  const toggleTheme = useThemeStore((s) => s.toggle)
  const theme = useThemeStore((s) => s.theme)
  const user = useAuthStore((s) => s.user)

  return (
    <header className="flex justify-between items-center w-full px-container-padding-desktop h-16 bg-surface-container-lowest border-b border-outline-variant shrink-0">
      <div className="flex items-center gap-3">
        <Icon name="fa-solid fa-bars" className="text-primary md:hidden cursor-pointer" />
        <h2 className="font-headline-md text-headline-md font-bold text-primary">{title}</h2>
        {subtitle && <span className="font-label-md text-label-md text-on-surface-variant/40 px-2 py-0.5 border border-outline-variant rounded hidden sm:inline">{subtitle}</span>}
      </div>
      <div className="flex items-center gap-4">
        <button onClick={toggleTheme} className="text-on-surface-variant hover:bg-surface-container-high p-2 rounded-full transition-colors" title="Alternar tema">
          <Icon name={theme === 'dark' ? 'light_mode' : 'dark_mode'} />
        </button>
        {user && (
          <button onClick={() => navigate('/profile')} className="hidden sm:flex items-center gap-3 pl-4 border-l border-outline-variant hover:opacity-80 transition-opacity">
            <div className="text-right">
              <p className="font-label-md text-label-md font-bold text-primary">{user.fullName}</p>
              <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{user.role ? ROLE_LABELS[user.role] : user.perfil}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container font-bold border border-primary-fixed-dim">
              {user.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
          </button>
        )}
      </div>
    </header>
  )
}
