/**
 * Configuração de Sidebars por Perfil
 * Baseado no documento NIVEIS-ACESSO-E-SIDEBARS.md
 */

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
  items: SidebarItem[];
}

export interface SidebarConfig {
  subtitle?: string;
  sections: SidebarSection[];
}

/**
 * PERFIL 1: RECEPCIONISTA
 */
export const SIDEBAR_RECEPCIONISTA: SidebarConfig = {
  sections: [
    {
      id: 'cadaveres',
      label: 'GESTÃO DE CADÁVERES',
      icon: 'users',
      items: [
        {
          id: 'nova-entrada',
          label: 'Nova Entrada',
          icon: 'file_pen',
          to: '/cadaveres/novo'
        },
        {
          id: 'lista-cadaveres',
          label: 'Lista de Cadáveres',
          icon: 'clipboard_list',
          to: '/cadaveres'
        },
        {
          id: 'busca-avancada',
          label: 'Busca Avançada',
          icon: 'search',
          to: '/cadaveres/busca'
        }
      ]
    },
    {
      id: 'pertences',
      label: 'PERTENCES',
      icon: 'box',
      items: [
        {
          id: 'registar-pertences',
          label: 'Registar Pertences',
          icon: 'plus',
          to: '/pertences/novo'
        },
        {
          id: 'devolver-pertences',
          label: 'Devolver Pertences',
          icon: 'fa-solid fa-arrow-rotate-left',
          to: '/pertences/devolver'
        }
      ]
    },
    {
      id: 'familiares',
      label: 'FAMILIARES',
      icon: 'users',
      items: [
        {
          id: 'registar-familiar',
          label: 'Registar Familiar',
          icon: 'plus',
          to: '/familiares/novo'
        },
        {
          id: 'lista-familiares',
          label: 'Lista de Familiares',
          icon: 'users',
          to: '/familiares'
        }
      ]
    },
    {
      id: 'liberacao',
      label: 'LIBERAÇÃO',
      icon: 'file',
      items: [
        {
          id: 'verificar-criterios',
          label: 'Verificar Critérios',
          icon: 'check',
          to: '/liberacao/verificar'
        },
        {
          id: 'emitir-guia',
          label: 'Emitir Guia de Saída',
          icon: 'file',
          to: '/liberacao/emitir'
        }
      ]
    }
  ]
};

/**
 * PERFIL 2: TÉCNICO DE MORGUE
 */
export const SIDEBAR_TECNICO: SidebarConfig = {
  sections: [
    {
      id: 'camaras-gavetas',
      label: 'CÂMARAS E GAVETAS',
      icon: 'building',
      items: [
        {
          id: 'painel-camaras',
          label: 'Painel de Câmaras',
          icon: 'folder_open',
          to: '/camaras'
        },
        {
          id: 'mapa-gavetas',
          label: 'Mapa de Gavetas',
          icon: 'map',
          to: '/gavetas/mapa'
        },
        {
          id: 'alocar-corpo',
          label: 'Alocar Corpo',
          icon: 'map_pin',
          to: '/gavetas/alocar'
        },
        {
          id: 'mover-corpo',
          label: 'Mover Corpo',
          icon: 'arrows_rotate',
          to: '/gavetas/mover'
        }
      ]
    },
    {
      id: 'temperaturas',
      label: 'TEMPERATURAS',
      icon: 'temperature',
      items: [
        {
          id: 'registar-temperatura',
          label: 'Registar Temperatura',
          icon: 'plus',
          to: '/temperaturas/registar'
        },
        {
          id: 'historico-temperaturas',
          label: 'Histórico',
          icon: 'chart_line',
          to: '/temperaturas/historico'
        }
      ]
    },
    {
      id: 'consultas',
      label: 'CONSULTAS',
      icon: 'users',
      items: [
        {
          id: 'lista-cadaveres',
          label: 'Lista de Cadáveres',
          icon: 'clipboard_list',
          to: '/cadaveres'
        },
        {
          id: 'busca-avancada',
          label: 'Busca Avançada',
          icon: 'search',
          to: '/cadaveres/busca'
        }
      ]
    }
  ]
};

/**
 * PERFIL 3: MÉDICO LEGISTA
 */
export const SIDEBAR_MEDICO: SidebarConfig = {
  sections: [
    {
      id: 'autopsias',
      label: 'AUTÓPSIAS',
      icon: 'microscope',
      items: [
        {
          id: 'agenda-autopsias',
          label: 'Agenda de Autópsias',
          icon: 'calendar',
          to: '/autopsias/agenda'
        },
        {
          id: 'nova-autopsia',
          label: 'Nova Autópsia',
          icon: 'plus',
          to: '/autopsias/nova'
        },
        {
          id: 'realizar-autopsia',
          label: 'Realizar Autópsia',
          icon: 'microscope',
          to: '/autopsias/realizar'
        },
        {
          id: 'minhas-autopsias',
          label: 'Minhas Autópsias',
          icon: 'clipboard_list',
          to: '/autopsias/minhas'
        }
      ]
    },
    {
      id: 'relatorios',
      label: 'RELATÓRIOS',
      icon: 'chart_bar',
      items: [
        {
          id: 'relatorios-medicos',
          label: 'Relatórios Médicos',
          icon: 'file',
          to: '/relatorios/medicos'
        },
        {
          id: 'estatisticas-causas',
          label: 'Estatísticas de Causas',
          icon: 'chart_line',
          to: '/relatorios/causas'
        }
      ]
    },
    {
      id: 'consultas',
      label: 'CONSULTAS',
      icon: 'users',
      items: [
        {
          id: 'lista-cadaveres',
          label: 'Lista de Cadáveres',
          icon: 'clipboard_list',
          to: '/cadaveres'
        },
        {
          id: 'busca-avancada',
          label: 'Busca Avançada',
          icon: 'search',
          to: '/cadaveres/busca'
        }
      ]
    }
  ]
};

/**
 * PERFIL 4: ADMINISTRADOR LOCAL
 */
export const SIDEBAR_ADMIN_LOCAL: SidebarConfig = {
  sections: [
    {
      id: 'cadaveres',
      label: 'CADÁVERES',
      icon: 'users',
      items: [
        { id: 'nova-entrada', label: 'Nova Entrada', icon: 'file_pen', to: '/cadaveres/novo' },
        { id: 'lista-cadaveres', label: 'Lista de Cadáveres', icon: 'clipboard_list', to: '/cadaveres' },
        { id: 'busca-avancada', label: 'Busca Avançada', icon: 'search', to: '/cadaveres/busca' }
      ]
    },
    {
      id: 'camaras-gavetas',
      label: 'CÂMARAS & GAVETAS',
      icon: 'building',
      items: [
        { id: 'painel-camaras', label: 'Painel de Câmaras', icon: 'folder_open', to: '/camaras' },
        { id: 'mapa-gavetas', label: 'Mapa de Gavetas', icon: 'map', to: '/gavetas/mapa' },
        { id: 'alocar-corpo', label: 'Alocar Corpo', icon: 'map_pin', to: '/gavetas/alocar' },
        { id: 'temperaturas', label: 'Temperaturas', icon: 'temperature', to: '/temperaturas' }
      ]
    },
    {
      id: 'pertences-familiares',
      label: 'PERTENCES & FAMILIARES',
      icon: 'box',
      items: [
        { id: 'pertences', label: 'Pertences', icon: 'box', to: '/pertences' },
        { id: 'familiares', label: 'Familiares', icon: 'users', to: '/familiares' }
      ]
    },
    {
      id: 'liberacao',
      label: 'LIBERAÇÃO',
      icon: 'file',
      items: [
        { id: 'verificar-criterios', label: 'Verificar Critérios', icon: 'check', to: '/liberacao/verificar' },
        { id: 'emitir-guia', label: 'Emitir Guia', icon: 'file', to: '/liberacao/emitir' }
      ]
    },
    {
      id: 'autopsias',
      label: 'AUTÓPSIAS',
      icon: 'microscope',
      items: [
        { id: 'agenda', label: 'Agenda', icon: 'calendar', to: '/autopsias/agenda' },
        { id: 'agendar-autopsia', label: 'Agendar Autópsia', icon: 'plus', to: '/autopsias/agendar' }
      ]
    },
    {
      id: 'relatorios',
      label: 'RELATÓRIOS',
      icon: 'chart_bar',
      items: [
        { id: 'relatorios-gerenciais', label: 'Relatórios Gerenciais', icon: 'chart_line', to: '/relatorios' },
        { id: 'estatisticas', label: 'Estatísticas', icon: 'chart_bar', to: '/relatorios/estatisticas' }
      ]
    },
    {
      id: 'administracao',
      label: 'ADMINISTRAÇÃO',
      icon: 'users',
      items: [
        { id: 'usuarios', label: 'Usuários da Morgue', icon: 'user', to: '/usuarios' },
        { id: 'configuracoes', label: 'Configurações da Morgue', icon: 'settings', to: '/configuracoes' }
      ]
    }
  ]
};

/**
 * PERFIL 5: AUDITOR NACIONAL
 */
export const SIDEBAR_AUDITOR: SidebarConfig = {
  subtitle: 'Modo Auditoria (Somente Leitura)',
  sections: [
    {
      id: 'visao-nacional',
      label: 'VISÃO NACIONAL',
      icon: 'globe',
      items: [
        { id: 'mapa-morgues', label: 'Mapa de Morgues', icon: 'map', to: '/morgues/mapa' },
        { id: 'selecionar-provincia', label: 'Selecionar Província', icon: 'map_pin', to: '/provincias' },
        { id: 'selecionar-morgue', label: 'Selecionar Morgue', icon: 'building', to: '/morgues' }
      ]
    },
    {
      id: 'consultas',
      label: 'CONSULTAS',
      icon: 'users',
      items: [
        { id: 'todos-cadaveres', label: 'Todos os Cadáveres', icon: 'clipboard_list', to: '/cadaveres' },
        { id: 'busca-avancada', label: 'Busca Avançada Nacional', icon: 'search', to: '/cadaveres/busca' },
        { id: 'camaras-todas', label: 'Câmaras (Todas)', icon: 'folder_open', to: '/camaras' },
        { id: 'pertences-todos', label: 'Pertences (Todos)', icon: 'box', to: '/pertences' },
        { id: 'familiares-todos', label: 'Familiares (Todos)', icon: 'users', to: '/familiares' },
        { id: 'autopsias-todas', label: 'Autópsias (Todas)', icon: 'microscope', to: '/autopsias' }
      ]
    },
    {
      id: 'relatorios-auditoria',
      label: 'RELATÓRIOS DE AUDITORIA',
      icon: 'chart_bar',
      items: [
        { id: 'relatorio-entradas', label: 'Relatório de Entradas', icon: 'chart_line', to: '/relatorios/entradas' },
        { id: 'relatorio-saidas', label: 'Relatório de Saídas', icon: 'chart_down', to: '/relatorios/saidas' },
        { id: 'relatorio-ocupacao', label: 'Relatório de Ocupação', icon: 'chart_bar', to: '/relatorios/ocupacao' },
        { id: 'logs-auditoria', label: 'Logs de Auditoria', icon: 'search', to: '/logs/auditoria' },
        { id: 'relatorio-completo', label: 'Relatório Completo', icon: 'clipboard_list', to: '/relatorios/completo' }
      ]
    }
  ]
};

/**
 * Retorna a configuração do sidebar baseado no perfil do usuário
 */
export const getSidebarConfig = (perfil: string): SidebarConfig => {
  switch (perfil) {
    case 'Recepcionista':
      return SIDEBAR_RECEPCIONISTA;
    
    case 'Técnico de Morgue':
      return SIDEBAR_TECNICO;
    
    case 'Médico Legista':
      return SIDEBAR_MEDICO;
    
    case 'Administrador Local':
      return SIDEBAR_ADMIN_LOCAL;
    
    case 'Auditor Nacional':
      return SIDEBAR_AUDITOR;
    
    // TODO: Adicionar outros perfis
    // - Gestor MINSA
    // - Gestor Provincial
    // - Agente SIC
    // - Administrador Nacional
    // - Magistrado/Procurador
    
    default:
      return SIDEBAR_RECEPCIONISTA; // Default
  }
};
