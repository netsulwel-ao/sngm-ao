import type { UserRole } from '../types'

export const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrador',
  recepcionista: 'Recepcionista',
  tecnico: 'Técnico',
  medico: 'Médico',
  administrativo: 'Administrativo',
  financeiro: 'Financeiro',
  policia: 'Polícia',
  funeraria: 'Funerária',
  admin_nacional: 'Administrador Nacional',
  auditor: 'Auditor Nacional',
  gestor_minsa: 'Gestor MINSA',
  gestor_provincial: 'Gestor Provincial',
  agente_sic: 'Agente SIC',
  magistrado: 'Magistrado/Procurador',
}

type MenuRole = Extract<UserRole, 'admin' | 'recepcionista' | 'tecnico' | 'medico' | 'administrativo' | 'financeiro' | 'policia' | 'funeraria'>

export const ROLE_PERMISSIONS: Record<MenuRole, string[]> = {
  admin: ['dashboard', 'bodies', 'chambers', 'autopsies', 'blocks', 'releases', 'reports', 'admin'],
  recepcionista: ['dashboard', 'bodies:view', 'bodies:create', 'identification'],
  tecnico: ['dashboard', 'bodies:view', 'chambers', 'identification'],
  medico: ['dashboard', 'bodies:view', 'autopsies'],
  administrativo: ['dashboard', 'bodies:view', 'releases', 'blocks:view', 'reports'],
  financeiro: ['dashboard', 'bodies:view', 'reports'],
  policia: ['dashboard', 'bodies:view', 'blocks'],
  funeraria: ['dashboard', 'releases:view'],
}

export const ROLE_MENU: Record<MenuRole, { label: string; icon: string; path: string; permission?: string }[]> = {
  admin: [
    { label: 'Dashboard', icon: 'dashboard', path: '/' },
    { label: 'Corpos', icon: 'inventory_2', path: '/bodies' },
    { label: 'Câmaras', icon: 'ac_unit', path: '/chambers' },
    { label: 'Autópsias', icon: 'science', path: '/autopsies' },
    { label: 'Bloqueios', icon: 'lock', path: '/blocks' },
    { label: 'Liberações', icon: 'check_circle', path: '/releases' },
    { label: 'Relatórios', icon: 'assessment', path: '/reports' },
    { label: 'Utilizadores', icon: 'group', path: '/admin' },
    { label: 'Configurações', icon: 'settings', path: '/admin/settings' },
    { label: 'Auditoria', icon: 'description', path: '/admin/audit' },
  ],
  recepcionista: [
    { label: 'Dashboard', icon: 'dashboard', path: '/' },
    { label: 'Novo Registo', icon: 'add_circle', path: '/bodies/entry' },
    { label: 'Corpos', icon: 'inventory_2', path: '/bodies' },
    { label: 'Identificação', icon: 'badge', path: '/identification' },
  ],
  tecnico: [
    { label: 'Dashboard', icon: 'dashboard', path: '/' },
    { label: 'Corpos', icon: 'inventory_2', path: '/bodies' },
    { label: 'Câmaras', icon: 'ac_unit', path: '/chambers' },
    { label: 'Identificação', icon: 'badge', path: '/identification' },
  ],
  medico: [
    { label: 'Dashboard', icon: 'dashboard', path: '/' },
    { label: 'Corpos', icon: 'inventory_2', path: '/bodies' },
    { label: 'Autópsias', icon: 'science', path: '/autopsies' },
  ],
  administrativo: [
    { label: 'Dashboard', icon: 'dashboard', path: '/' },
    { label: 'Corpos', icon: 'inventory_2', path: '/bodies' },
    { label: 'Liberações', icon: 'check_circle', path: '/releases' },
    { label: 'Bloqueios', icon: 'lock', path: '/blocks' },
    { label: 'Relatórios', icon: 'assessment', path: '/reports' },
  ],
  financeiro: [
    { label: 'Dashboard', icon: 'dashboard', path: '/' },
    { label: 'Corpos', icon: 'inventory_2', path: '/bodies' },
    { label: 'Relatórios', icon: 'assessment', path: '/reports' },
  ],
  policia: [
    { label: 'Dashboard', icon: 'dashboard', path: '/' },
    { label: 'Corpos', icon: 'inventory_2', path: '/bodies' },
    { label: 'Bloqueios', icon: 'lock', path: '/blocks' },
  ],
  funeraria: [
    { label: 'Dashboard', icon: 'dashboard', path: '/' },
    { label: 'Liberações', icon: 'check_circle', path: '/releases' },
  ],
}
