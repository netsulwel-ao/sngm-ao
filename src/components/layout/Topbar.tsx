import { useThemeStore } from '../../store/themeStore'
import { useAuthStore } from '../../store/authStore'
import { ROLE_LABELS } from '../../utils/constants'
import { Icon } from '../common/Icon'

interface TopbarProps {
  title: string
  subtitle?: string
}

export function Topbar({ title, subtitle }: TopbarProps) {
  const toggleTheme = useThemeStore((s) => s.toggle)
  const theme = useThemeStore((s) => s.theme)
  const user = useAuthStore((s) => s.user)

  return (
    <header className="h-16 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/40 flex items-center justify-between px-6 lg:px-8">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-4">
        <button onClick={toggleTheme} className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
          <Icon name={theme === 'dark' ? 'light_mode' : 'dark_mode'} />
        </button>
        {user && (
          <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Icon name="verified" className="text-lg" />
            {ROLE_LABELS[user.role]}
          </div>
        )}
      </div>
    </header>
  )
}
