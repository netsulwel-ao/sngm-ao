import { NavLink } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { ROLE_MENU, ROLE_LABELS } from '../../utils/constants'
import { Icon } from '../common/Icon'

export function Sidebar() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const menuItems = user ? ROLE_MENU[user.role] || [] : []

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white dark:bg-gray-900/90 border-r border-gray-200 dark:border-gray-800 flex flex-col z-40">
      <div className="p-6 border-b border-gray-200 dark:border-gray-800">
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">SIGEM</h1>
        <p className="text-xs text-gray-500 dark:text-gray-400">Sistema de Gestão de Morgue</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`
            }
          >
            <Icon name={item.icon} className="text-xl" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center">
            <Icon name="person" className="text-primary text-lg" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user?.fullName}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{user ? ROLE_LABELS[user.role] : ''}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
        >
          <Icon name="logout" className="text-lg" />
          Sair
        </button>
      </div>
    </aside>
  )
}
