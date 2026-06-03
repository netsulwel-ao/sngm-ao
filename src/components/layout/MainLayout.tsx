import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { useAuthStore } from '../../store/authStore'

const SIDEBAR_WIDTH_CLASS = 'md:pl-64'

interface MainLayoutProps {
  children: React.ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const user = useAuthStore((s) => s.user)

  return (
    <div className="bg-surface-container-low text-on-surface font-body-md overflow-x-hidden">
      <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />

      <div className={SIDEBAR_WIDTH_CLASS}>
        <header className="fixed top-0 right-0 left-64 z-50 bg-surface-container-lowest border-b border-outline-variant flex items-center justify-between h-16 px-4 md:px-container-padding-desktop transition-all md:left-64">
          <div className="flex items-center gap-4">
            <label className="lg:hidden p-2 hover:bg-surface-container rounded-full cursor-pointer" htmlFor="sidenav-open" onClick={() => setMobileOpen(true)}>
              <span className="material-symbols-outlined">menu</span>
            </label>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-status-available/10 rounded-full">
              <div className="w-2 h-2 rounded-full bg-status-available animate-pulse" />
              <span className="font-label-md text-label-md text-status-available uppercase tracking-wider">Sincronizado</span>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <button className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-container-high text-on-surface-variant transition-colors">
              <span className="material-symbols-outlined text-[24px]">sync</span>
            </button>
            <button className="relative flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-container-high text-on-surface-variant transition-colors">
              <span className="material-symbols-outlined text-[24px]">notifications</span>
              <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full" />
            </button>
            <div className="flex items-center gap-3 ml-1 md:ml-2 pl-2 md:pl-4 border-l border-outline-variant cursor-pointer group">
              <div className="text-right hidden sm:block">
                <p className="font-label-md text-label-md text-on-surface group-hover:text-primary transition-colors">Min. Saúde</p>
                <p className="text-[10px] text-on-surface-variant uppercase font-bold tracking-tighter">Admin Central</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[24px]">account_circle</span>
              </div>
            </div>
          </div>
        </header>

        <main className="pt-16 min-h-screen">
          <div className="p-4 md:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
      <div className="fixed bottom-4 right-4 md:bottom-8 md:right-8 z-50">
        <div className="bg-primary text-on-primary clinical-shadow px-4 py-2.5 md:px-5 md:py-3 rounded-2xl flex items-center gap-3 border border-white/10 shadow-2xl">
          <span className="material-symbols-outlined text-[20px] animate-pulse">cloud_upload</span>
          <div className="flex flex-col">
            <span className="font-label-md text-[10px] md:text-[12px] font-bold uppercase tracking-widest">Sincronização</span>
            <span className="text-[9px] md:text-[10px] opacity-70">Há 12s</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MainLayout
