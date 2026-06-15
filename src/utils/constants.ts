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

type MenuRole = Extract<UserRole, 'admin' | 'recepcionista' | 'tecnico' | 'medico' | 'administrativo' | 'financeiro' | 'policia' | 'funeraria' | 'admin_nacional' | 'auditor' | 'gestor_minsa' | 'gestor_provincial' | 'agente_sic' | 'magistrado'>

export const ROLE_PERMISSIONS: Record<MenuRole, string[]> = {
  admin: ['dashboard', 'bodies', 'chambers', 'autopsies', 'blocks', 'releases', 'reports', 'admin'],
  recepcionista: ['dashboard', 'bodies:view', 'bodies:create', 'identification'],
  tecnico: ['dashboard', 'bodies:view', 'chambers', 'identification'],
  medico: ['dashboard', 'bodies:view', 'autopsies'],
  administrativo: ['dashboard', 'bodies:view', 'releases', 'blocks:view', 'reports'],
  financeiro: ['dashboard', 'bodies:view', 'reports'],
  policia: ['dashboard', 'bodies:view', 'blocks'],
  funeraria: ['dashboard', 'releases:view'],
  admin_nacional: ['*'], // Acesso total
  auditor: ['dashboard', 'bodies:view', 'autopsies:view', 'reports', 'audit'],
  gestor_minsa: ['dashboard', 'bodies:view', 'reports', 'audit:view', 'morgues:view'],
  gestor_provincial: ['dashboard', 'bodies:view', 'reports', 'audit:view', 'morgues:view'],
  agente_sic: ['dashboard', 'bodies:view', 'autopsies:view', 'identification'],
  magistrado: ['dashboard', 'bodies:view', 'autopsies:view', 'releases:manage', 'blocks:manage'],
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
  admin_nacional: [
    { label: 'Dashboard', icon: 'dashboard', path: '/' },
    { label: 'Corpos', icon: 'inventory_2', path: '/bodies' },
    { label: 'Câmaras', icon: 'ac_unit', path: '/chambers' },
    { label: 'Autópsias', icon: 'science', path: '/autopsies' },
    { label: 'Bloqueios', icon: 'lock', path: '/blocks' },
    { label: 'Liberações', icon: 'check_circle', path: '/releases' },
    { label: 'Relatórios', icon: 'assessment', path: '/reports' },
    { label: 'Utilizadores', icon: 'group', path: '/admin' },
    { label: 'Morgues', icon: 'business', path: '/admin/morgues' },
    { label: 'Configurações', icon: 'settings', path: '/admin/settings' },
    { label: 'Auditoria', icon: 'description', path: '/admin/audit' },
  ],
  auditor: [
    { label: 'Dashboard', icon: 'dashboard', path: '/' },
    { label: 'Corpos', icon: 'inventory_2', path: '/bodies' },
    { label: 'Autópsias', icon: 'science', path: '/autopsies' },
    { label: 'Relatórios', icon: 'assessment', path: '/reports' },
    { label: 'Auditoria', icon: 'description', path: '/admin/audit' },
  ],
  gestor_minsa: [
    { label: 'Dashboard', icon: 'dashboard', path: '/' },
    { label: 'Corpos', icon: 'inventory_2', path: '/bodies' },
    { label: 'Relatórios', icon: 'assessment', path: '/reports' },
    { label: 'Estatísticas', icon: 'bar_chart', path: '/reports/stats' },
    { label: 'Auditoria', icon: 'description', path: '/admin/audit' },
  ],
  gestor_provincial: [
    { label: 'Dashboard', icon: 'dashboard', path: '/' },
    { label: 'Corpos', icon: 'inventory_2', path: '/bodies' },
    { label: 'Relatórios', icon: 'assessment', path: '/reports' },
    { label: 'Estatísticas', icon: 'bar_chart', path: '/reports/stats' },
    { label: 'Auditoria', icon: 'description', path: '/admin/audit' },
  ],
  agente_sic: [
    { label: 'Dashboard', icon: 'dashboard', path: '/' },
    { label: 'Buscar Corpos', icon: 'search', path: '/bodies' },
    { label: 'Autópsias', icon: 'science', path: '/autopsies' },
    { label: 'Identificação', icon: 'badge', path: '/identification' },
  ],
  magistrado: [
    { label: 'Dashboard', icon: 'dashboard', path: '/' },
    { label: 'Corpos', icon: 'inventory_2', path: '/bodies' },
    { label: 'Autópsias', icon: 'science', path: '/autopsies' },
    { label: 'Liberações', icon: 'check_circle', path: '/releases' },
  ],
}
