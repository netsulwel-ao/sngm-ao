/** Mapeia rotas legadas do menu para rotas React existentes (ordem: mais específico primeiro). */
const PATH_REPLACEMENTS: [string, string][] = [
  ['/cadaveres/novo', '/bodies/entry'],
  ['/cadaveres/busca', '/bodies?busca=1'],
  ['/liberacao/verificar', '/releases?acao=verificar'],
  ['/liberacao/emitir', '/releases?acao=emitir'],
  ['/autopsias/agenda', '/autopsies?view=agenda'],
  ['/autopsias/agendar', '/autopsies?acao=agendar'],
  ['/autopsias/nova', '/autopsies?acao=agendar'],
  ['/autopsias/realizar', '/autopsies?status=em_andamento'],
  ['/autopsias/minhas', '/autopsies?minhas=1'],
  ['/gavetas/mapa', '/chambers'],
  ['/gavetas/alocar', '/chambers'],
  ['/gavetas/mover', '/chambers'],
  ['/relatorios/estatisticas', '/reports'],
  ['/relatorios/medicos', '/reports'],
  ['/relatorios/causas', '/reports'],
  ['/relatorios/entradas', '/reports'],
  ['/relatorios/saidas', '/reports'],
  ['/relatorios/ocupacao', '/reports'],
  ['/relatorios/completo', '/reports'],
  ['/logs/auditoria', '/admin/audit'],
  ['/pertences/novo', '/bodies'],
  ['/pertences/devolver', '/bodies'],
  ['/pertences', '/bodies'],
  ['/familiares/novo', '/bodies'],
  ['/familiares', '/bodies'],
  ['/temperaturas/registar', '/chambers'],
  ['/temperaturas/historico', '/chambers'],
  ['/temperaturas', '/chambers'],
  ['/morgues/mapa', '/'],
  ['/morgues', '/'],
  ['/provincias', '/'],
  ['/cadaveres', '/bodies'],
  ['/camaras', '/chambers'],
  ['/gavetas', '/chambers'],
  ['/autopsias', '/autopsies'],
  ['/liberacao', '/releases'],
  ['/relatorios', '/reports'],
  ['/usuarios', '/admin'],
  ['/configuracoes', '/admin/settings'],
]

export const RESERVED_BODY_IDS = new Set(['busca', 'entry', 'edit', 'novo'])
export const RESERVED_RELEASE_IDS = new Set(['verificar', 'emitir', 'create', 'novo'])
export const RESERVED_AUTOPSY_IDS = new Set(['agenda', 'agendar', 'nova', 'realizar', 'minhas', 'create'])
export const RESERVED_CHAMBER_IDS = new Set(['mapa', 'alocar', 'mover', 'novo'])

export function normalizeAppPath(path: string): string {
  const [pathname, query] = path.split('?')
  let result = pathname
  for (const [from, to] of PATH_REPLACEMENTS) {
    if (result === from || result.startsWith(`${from}/`)) {
      result = to + result.slice(from.length)
      break
    }
  }
  return query ? `${result}?${query}` : result
}

export function isReservedSegment(
  id: string | undefined,
  reserved: Set<string>,
): boolean {
  return !!id && reserved.has(id)
}
