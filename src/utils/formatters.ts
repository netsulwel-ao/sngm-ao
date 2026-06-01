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
    entrada: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    em_camara: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    em_autopsia: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    liberado: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    saiu: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
    agendada: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    em_andamento: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    concluida: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    cancelada: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    pendente: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    autorizada: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    ativa: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    inativa: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
    manutencao: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    livre: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    ocupado: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    reservado: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}
