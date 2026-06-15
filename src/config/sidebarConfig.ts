import { hasPermission, isAdminNacional } from '../utils/permissions';

export interface SidebarItem {
  id: string;
  label: string;
  icon: string;
  to?: string;
  badge?: number;
  children?: SidebarItem[];
}

export interface SidebarSection {
  id: string;
  label: string;
  icon: string;
  to: string;
  items: SidebarItem[];
}

export interface SidebarConfig {
  sections: SidebarSection[];
}

interface MasterSection {
  id: string;
  label: string;
  icon: string;
  to: string;
  order: number;
  requiredPermissions: string[];
}

const MASTER_SECTIONS: MasterSection[] = [
  {
    id: 'morgues',
    label: 'Morgues',
    icon: 'location_city',
    to: '/morgues',
    order: 0,
    requiredPermissions: ['morgues.listar', 'morgues.criar'],
  },
  {
    id: 'cadaveres',
    label: 'Cadáveres',
    icon: 'users',
    to: '/bodies',
    order: 1,
    requiredPermissions: ['cadaveres.listar', 'cadaveres.ver', 'cadaveres.criar', 'cadaveres.editar'],
  },
  {
    id: 'camaras-gavetas',
    label: 'Câmaras & Gavetas',
    icon: 'building',
    to: '/chambers',
    order: 2,
    requiredPermissions: ['camaras.listar', 'camaras.criar', 'gavetas.listar', 'gavetas.criar', 'gavetas.alocar'],
  },
  {
    id: 'autopsias',
    label: 'Autópsias',
    icon: 'microscope',
    to: '/autopsies',
    order: 3,
    requiredPermissions: ['autopsias.listar', 'autopsias.agendar', 'autopsias.realizar', 'autopsias.relatorio'],
  },
  {
    id: 'liberacao',
    label: 'Liberação',
    icon: 'file',
    to: '/releases',
    order: 4,
    requiredPermissions: ['guias.listar', 'guias.criar'],
  },
  {
    id: 'usuarios',
    label: 'Utilizadores',
    icon: 'manage_accounts',
    to: '/admin',
    order: 6,
    requiredPermissions: ['usuarios.listar', 'usuarios.criar', 'usuarios.editar'],
  },
  {
    id: 'relatorios',
    label: 'Relatórios & Estatísticas',
    icon: 'bar_chart',
    to: '/reports',
    order: 7,
    requiredPermissions: ['relatorios.basico', 'relatorios.geral', 'relatorios.exportar'],
  },
  {
    id: 'auditoria',
    label: 'Auditoria',
    icon: 'policy',
    to: '/admin/audit',
    order: 8,
    requiredPermissions: ['auditoria.listar'],
  },
  {
    id: 'administracao',
    label: 'Administração',
    icon: 'settings',
    to: '/admin/settings',
    order: 9,
    requiredPermissions: ['configuracoes.morgue', 'configuracoes.ler', 'configuracoes.atualizar'],
  },
];

export function buildSidebarFromPermissions(permissions: string[], perfil?: string): SidebarConfig {
  // ⭐ ADMIN NACIONAL VÊ TUDO
  if (isAdminNacional(perfil)) {
    const sections: SidebarSection[] = MASTER_SECTIONS
      .sort((a, b) => a.order - b.order)
      .map((sec) => ({
        id: sec.id,
        label: sec.label,
        icon: sec.icon,
        to: sec.to,
        items: [],
      }));
    return { sections };
  }

  const sections: SidebarSection[] = MASTER_SECTIONS
    .filter((sec) =>
      sec.requiredPermissions.some((perm) => hasPermission(permissions, perm, perfil))
    )
    .sort((a, b) => a.order - b.order)
    .map((sec) => ({
      id: sec.id,
      label: sec.label,
      icon: sec.icon,
      to: sec.to,
      items: [],
    }));

  return { sections };
}

export function getSidebarForUser(permissions: string[], perfil?: string): SidebarConfig {
  // ⭐ ADMIN NACIONAL VÊ TUDO
  if (isAdminNacional(perfil)) {
    return buildSidebarFromPermissions(['*'], perfil);
  }

  if (!permissions || permissions.length === 0) {
    return { sections: [] };
  }
  return buildSidebarFromPermissions(permissions, perfil);
}
