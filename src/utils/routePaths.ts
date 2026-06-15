/** Mapeia rotas legadas do menu para rotas React existentes (ordem: mais específico primeiro). */
const PATH_REPLACEMENTS: [string, string][] = [
  // ── CADÁVERES ──
  ['/cadaveres/novo', '/bodies/entry'],
  ['/cadaveres/busca', '/bodies?busca=1'],
  ['/cadaveres/bloqueio', '/blocks'],

  // ── CÂMARAS & GAVETAS ──
  ['/gavetas/mapa', '/chambers?view=mapa'],
  ['/gavetas/alocar', '/chambers?view=alocar'],
  ['/gavetas/mover', '/chambers?view=mover'],
  ['/camaras', '/chambers?view=painel'],
  ['/gavetas', '/chambers'],
  ['/temperaturas/registar', '/chambers?view=temperaturas'],
  ['/temperaturas/historico', '/chambers?view=temperaturas'],
  ['/temperaturas', '/chambers?view=temperaturas'],

  // ── AUTÓPSIAS ──
  ['/autopsias/agenda', '/autopsies?view=agenda'],
  ['/autopsias/agendar', '/autopsies?acao=agendar'],
  ['/autopsias/nova', '/autopsies?acao=agendar'],
  ['/autopsias/realizar', '/autopsies?status=em_andamento'],
  ['/autopsias/minhas', '/autopsies?minhas=1'],
  ['/autopsias', '/autopsies'],

  // ── LIBERAÇÃO ──
  ['/liberacao/verificar', '/releases?acao=verificar'],
  ['/liberacao/emitir', '/releases?acao=emitir'],
  ['/liberacao/guias', '/releases?view=guias'],
  ['/liberacao', '/releases'],

  // ── PERTENCES & FAMILIARES ──
  ['/pertences/novo', '/bodies?view=pertences'],
  ['/pertences/devolver', '/bodies?view=devolver'],
  ['/pertences', '/bodies?view=pertences'],
  ['/familiares/novo', '/bodies?view=familiares'],
  ['/familiares', '/bodies?view=familiares'],

  // ── PROVÍNCIAS ──
  ['/provincias', '/'],

  // ── UTILIZADORES ──
  ['/usuarios/novo', '/admin?view=novo'],
  ['/usuarios/bloqueados', '/admin?view=bloqueados'],
  ['/usuarios', '/admin'],

  // ── RELATÓRIOS ──
  ['/relatorios/autopsia', '/reports?view=autopsia'],
  ['/relatorios/estatisticas', '/reports?view=estatisticas'],
  ['/relatorios/medicos', '/reports?view=medicos'],
  ['/relatorios/causas', '/reports?view=causas'],
  ['/relatorios/entradas', '/reports?view=entradas'],
  ['/relatorios/saidas', '/reports?view=saidas'],
  ['/relatorios/ocupacao', '/reports?view=ocupacao'],
  ['/relatorios/completo', '/reports?view=completo'],
  ['/relatorios/exportar', '/reports?view=exportar'],
  ['/relatorios', '/reports'],

  // ── AUDITORIA & ADMIN ──
  ['/logs/auditoria', '/admin/audit'],
  ['/administracao/roles', '/admin?view=roles'],
  ['/configuracoes', '/admin/settings'],

  // ── CADÁVERES (geral) ──
  ['/cadaveres', '/bodies'],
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
