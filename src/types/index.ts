export type UserRole =
  | 'admin'
  | 'recepcionista'
  | 'tecnico'
  | 'medico'
  | 'administrativo'
  | 'financeiro'
  | 'policia'
  | 'funeraria'
  | 'admin_nacional'
  | 'auditor'
  | 'gestor_minsa'
  | 'gestor_provincial'
  | 'agente_sic'
  | 'magistrado'

export interface User {
  id: string
  nome: string
  email: string
  perfil: string // Recepcionista, Técnico de Morgue, Médico Legista, Administrador Local, Auditor Nacional, Gestor MINSA, Gestor Provincial, Agente SIC, Administrador Nacional, Magistrado/Procurador
  morgueId?: string
  provinciaId?: string
  telefone?: string
  numeroBI?: string
  cargo?: string
  departamento?: string
  ativo: boolean
  bloqueado: boolean
  motivoBloqueio?: string
  mfaAtivo: boolean
  ultimoAcesso?: string
  ultimoIP?: string
  createdAt: string
  updatedAt: string
  username?: string
  fullName?: string
  role?: UserRole
  active?: boolean
  lastLogin?: string
}

export interface Morgue {
  id: string
  nome: string
  provinciaId: string
  municipio: string
  endereco?: string
  capacidadeTotal: number
  telefone?: string
  status: string
  camaras: Camara[]
  createdAt: string
  updatedAt: string
}

export interface Camara {
  id: string
  morgueId: string
  numero: string
  temperaturaIdeal: number
  temperaturaAtual?: number
  status: string
  tipoIsolamento: string
  gavetas: Gaveta[]
  createdAt: string
  updatedAt: string
}

export interface Gaveta {
  id: string
  camaraId: string
  numero: string
  codigoQR: string
  status: string
  capacidade: number
  cadaveres: Cadaver[]
  camara?: Camara
  createdAt: string
  updatedAt: string
}

export interface Cadaver {
  id: string
  idUnicoNacional: string
  nome?: string
  numeroBI?: string
  idade?: number
  sexo?: string
  naturalidade?: string
  morada?: string
  dataHoraEntrada: string
  proveniencia: string
  localEspecifico?: string
  veiculoTransportador?: string
  responsavelEntrega?: string
  estadoIdentificacao: string
  statusProcesso: string
  fotografias: string[]
  observacoes?: string
  gavetaId?: string
  gaveta?: Gaveta
  morgueId: string
  morgue: Morgue
  pertences: Pertence[]
  familiares: Familiar[]
  autopsia?: Autopsia
  guiaSaida?: GuiaSaida
  bloqueioJudicial: boolean
  motivoBloqueio?: string
  magistradoResponsavel?: string
  tribunalOrigem?: string
  numeroProcesso?: string
  dataBloqueio?: string
  dataDesbloqueio?: string
  createdAt: string
  updatedAt: string
}

export interface Pertence {
  id: string
  cadaverId: string
  cadaver: Cadaver
  categoria: string
  descricao: string
  quantidade: number
  valorEstimado?: number
  fotografias: string[]
  codigoQRSaco?: string
  devolvido: boolean
  dataHoraDevolucao?: string
  receptorNome?: string
  receptorBI?: string
  assinatura?: string
  createdAt: string
  updatedAt: string
}

export interface Familiar {
  id: string
  cadaverId: string
  cadaver: Cadaver
  nome: string
  numeroBI: string
  telefone: string
  email?: string
  endereco?: string
  grauParentesco: string
  declarante: boolean
  documentos: string[]
  createdAt: string
  updatedAt: string
}

export interface Autopsia {
  id: string
  cadaverId: string
  cadaver: Cadaver
  medicoLegistaId: string
  medicoLegista: User
  dataHoraAgendada?: string
  dataHoraRealizada?: string
  status: string
  prioridade: string
  ordemJudicial?: string
  relatorio?: RelatorioAutopsia
  createdAt: string
  updatedAt: string
}

export interface RelatorioAutopsia {
  id: string
  autopsiaId: string
  autopsia: Autopsia
  exameExterno: string
  exameInterno: string
  causaObitoImediata: string
  causaObitoBasica: string
  causaObitoIntermedia?: string
  conclusao: string
  assinaturaDigital: string
  dataEmissao: string
  createdAt: string
  updatedAt: string
}

export interface GuiaSaida {
  id: string
  cadaverId: string
  cadaver: Cadaver
  familiarId: string
  receptorNome: string
  receptorBI: string
  receptorTelefone: string
  parentesco: string
  tipoDestino: string
  localDestino: string
  funerariaResponsavel?: string
  veiculoPlaca?: string
  documentosEntregues: string[]
  assinaturaReceptor: string
  dataHoraEmissao: string
  hashVerificacao: string
  createdAt: string
  updatedAt: string
}

export interface AgenciaFuneraria {
  id: string
  nome: string
  licenca: string
  telefone?: string
  endereco?: string
  contato?: string
  ativa: boolean
  createdAt: string
  updatedAt: string
}

export interface Provincia {
  id: string
  nome: string
  codigo: string
  morgues: Morgue[]
  createdAt: string
  updatedAt: string
}

export interface BodyIdentification {
  identified?: boolean
  name?: string
  age?: number
  gender?: string
  document?: string
}

export interface Body {
  id: string
  code: string
  origin?: string
  entryDate?: string
  status?: string
  createdAt: string
  updatedAt?: string
  identification?: BodyIdentification
}

export interface ChamberPosition {
  code: string
  status: string
  bodyId?: string
}

export interface Chamber {
  id: string
  name?: string
  code: string
  status: string
  capacity: number
  temperature?: number
  positions?: ChamberPosition[]
}

export interface AutopsyReport {
  findings?: string
  causeOfDeath?: string
  observations?: string
  conclusion?: string
  addendums?: { content: string; createdAt: string; addedAt?: string; addedBy?: string }[]
}

export interface Autopsy {
  id: string
  bodyId: string
  status: string
  doctorId?: string
  scheduledDate?: string
  performedDate?: string
  report?: AutopsyReport
  addenda?: { content: string; createdAt: string }[]
  createdAt: string
  updatedAt?: string
}

export interface Block {
  id: string
  bodyId: string
  reason: string
  authority?: string
  document?: string
  unblocked?: boolean
  createdAt: string
}

export interface Release {
  id: string
  bodyId?: string
  status: string
  releaseDate?: string
  receiver?: { name?: string; document?: string; relationship?: string }
  requestedBy?: { name?: string; document?: string; relationship?: string }
  receiverName?: string
  createdAt?: string
  observations?: string
  [key: string]: unknown
}

export interface Family {
  id: string
  cadaverId?: string
  nome?: string
  name?: string
  numeroBI?: string
  telefone?: string
  grauParentesco?: string
  [key: string]: unknown
}

export interface Movement {
  id: string
  [key: string]: unknown
}

export interface AuditLog {
  id: string
  morgueId?: string
  morgueName?: string
  userId?: string
  userName?: string
  action: string
  entity: string
  entityId?: string
  changes?: string
  ipAddress?: string
  userAgent?: string
  createdAt: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination?: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
  total?: number
  page?: number
  limit?: number
  totalPages?: number
}

export interface LoginResponse {
  token: string
  user: User
  mfaRequired?: boolean
}
