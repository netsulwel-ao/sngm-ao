import { NavLink } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { ROLE_MENU, ROLE_LABELS } from '../../utils/constants'

export function Sidebar() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const menuItems = user ? ROLE_MENU[user.role] || [] : []

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-primary flex flex-col z-40 shadow-lg">
      <div className="px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
            <span className="material-symbols-outlined text-white text-xl">shield</span>
          </div>
          <div>
            <h1 className="font-headline-md text-headline-md font-extrabold text-on-primary leading-none">SNGM-AO</h1>
            <p className="font-label-sm text-label-sm text-on-primary/60 mt-0.5 uppercase tracking-wider">Nacional de Morgues</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 space-y-1 custom-scrollbar">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg font-label-md text-label-md transition-all duration-200 ${
                isActive
                  ? 'bg-tertiary-container text-on-tertiary-container font-bold shadow-sm translate-x-0.5'
                  : 'text-on-primary/70 hover:bg-white/10 hover:text-on-primary'
              }`
            }
          >
            <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto border-t border-white/10 px-4 py-4">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="w-9 h-9 rounded-full bg-primary-fixed/20 flex items-center justify-center">
            <span className="material-symbols-outlined text-on-primary text-lg">person</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-label-md text-label-md text-on-primary truncate">{user?.fullName}</p>
            <p className="font-label-sm text-label-sm text-on-primary/60 truncate">{user ? ROLE_LABELS[user.role] : ''}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 px-4 py-3 rounded-lg text-on-primary/60 hover:bg-white/10 hover:text-on-primary transition-all font-label-md text-label-md"
        >
          <span className="material-symbols-outlined text-[20px] text-sovereign-accent">logout</span>
          <span>Sair</span>
        </button>
      </div>
    </aside>
  )
}
