export function formatDate(d?: string | null) {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('pt-PT')
}

export function formatDateTime(d?: string | null) {
  if (!d) return '-'
  return new Date(d).toLocaleString('pt-PT')
}

export function formatTime(d?: string | null) {
  if (!d) return '-'
  return new Date(d).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })
}

export function translateStatus(status: string) {
  const map: Record<string, string> = {
    entrada: 'Entrada',
    em_camara: 'Em Câmara',
    em_autopsia: 'Em Autópsia',
    liberado: 'Liberado',
    saiu: 'Saiu',
    agendada: 'Agendada',
    em_andamento: 'Em Andamento',
    concluida: 'Concluída',
    cancelada: 'Cancelada',
    pendente: 'Pendente',
    autorizada: 'Autorizada',
    ativa: 'Ativa',
    inativa: 'Inativa',
    manutencao: 'Manutenção',
    livre: 'Livre',
    ocupado: 'Ocupado',
    reservado: 'Reservado',
  }
  return map[status] || status
}

export function statusColor(status: string) {
  const map: Record<string, string> = {
    entrada: 'bg-primary-fixed/40 text-on-primary-fixed border-primary-fixed-dim/30',
    em_camara: 'bg-status-available/10 text-status-available border-status-available/20',
    em_autopsia: 'bg-status-overcapacity/10 text-status-overcapacity border-status-overcapacity/20',
    liberado: 'bg-primary-container/10 text-on-primary-container border-primary-container/20',
    saiu: 'bg-surface-variant text-on-surface-variant border-outline-variant',
    agendada: 'bg-primary-fixed/40 text-on-primary-fixed border-primary-fixed-dim/30',
    em_andamento: 'bg-status-overcapacity/10 text-status-overcapacity border-status-overcapacity/20',
    concluida: 'bg-status-available/10 text-status-available border-status-available/20',
    cancelada: 'bg-error-container text-on-error-container border-error/20',
    pendente: 'bg-status-overcapacity/10 text-status-overcapacity border-status-overcapacity/20',
    autorizada: 'bg-status-available/10 text-status-available border-status-available/20',
    ativa: 'bg-status-available/10 text-status-available border-status-available/20',
    inativa: 'bg-surface-variant text-on-surface-variant border-outline-variant',
    manutencao: 'bg-status-maintenance/10 text-status-maintenance border-status-maintenance/20',
    livre: 'bg-status-available/10 text-status-available border-status-available/20',
    ocupado: 'bg-status-occupied/10 text-status-occupied border-status-occupied/20',
    reservado: 'bg-status-overcapacity/10 text-status-overcapacity border-status-overcapacity/20',
  }
  return map[status] || 'bg-surface-variant text-on-surface-variant border-outline-variant'
}
