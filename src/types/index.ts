export interface User {
  id: string
  username: string
  fullName: string
  email?: string
  role: UserRole
  morgueId: string
  active: boolean
  lastLogin?: string
  createdAt: string
  updatedAt: string
}

export type UserRole =
  | 'admin'
  | 'recepcionista'
  | 'tecnico'
  | 'medico'
  | 'administrativo'
  | 'financeiro'
  | 'policia'
  | 'funeraria'

export interface Morgue {
  id: string
  name: string
  code: string
  address?: string
  phone?: string
  email?: string
  active: boolean
  settings?: string
  createdAt: string
  updatedAt: string
  _count?: { users: number; bodies: number; chambers: number }
}

export interface Body {
  id: string
  morgueId: string
  code: string
  entryDate?: string
  entryTime?: string
  status: BodyStatus
  origin?: string
  identification?: BodyIdentification
  currentPosition?: BodyCurrentPosition
  observations?: string
  createdBy?: string
  createdAt: string
  updatedAt: string
  _count?: { movements: number; families: number; autopsies: number; blocks: number; releases: number; belongings: number }
}

export type BodyStatus = 'entrada' | 'em_camara' | 'em_autopsia' | 'liberado' | 'saiu'

export interface BodyIdentification {
  identified?: boolean
  name?: string
  age?: number
  gender?: string
  document?: string
}

export interface BodyCurrentPosition {
  chamberId?: string
  chamberCode?: string
  positionCode?: string
}

export interface Chamber {
  id: string
  morgueId: string
  code: string
  name?: string
  capacity: number
  temperature?: number
  status: ChamberStatus
  positions: ChamberPosition[]
  createdAt: string
  updatedAt: string
}

export type ChamberStatus = 'ativa' | 'inativa' | 'manutencao'

export interface ChamberPosition {
  code: string
  status: 'livre' | 'ocupado' | 'reservado'
  bodyId?: string
}

export interface Movement {
  id: string
  morgueId: string
  bodyId: string
  type: string
  fromPosition?: MovementPosition
  toPosition?: MovementPosition
  reason?: string
  performedBy?: string
  performedAt?: string
  createdAt: string
}

export interface MovementPosition {
  chamberId?: string
  chamberCode?: string
  positionCode?: string
}

export interface Family {
  id: string
  morgueId: string
  bodyId: string
  name: string
  relationship?: string
  document?: string
  phone?: string
  email?: string
  address?: string
  isPrimaryResponsible: boolean
  createdAt: string
  updatedAt: string
}

export interface Autopsy {
  id: string
  morgueId: string
  bodyId: string
  scheduledDate?: string
  performedDate?: string
  status: AutopsyStatus
  doctorId?: string
  report?: AutopsyReport
  createdAt: string
  updatedAt: string
}

export type AutopsyStatus = 'agendada' | 'em_andamento' | 'concluida' | 'cancelada'

export interface AutopsyReport {
  findings?: string
  causeOfDeath?: string
  observations?: string
  conclusion?: string
  addendums: AutopsyAddendum[]
}

export interface AutopsyAddendum {
  content: string
  addedBy?: string
  addedAt?: string
}

export interface Block {
  id: string
  morgueId: string
  bodyId: string
  reason: string
  authority?: string
  document?: string
  blockedBy?: string
  blockedAt?: string
  unblocked: boolean
  unblockedBy?: string
  unblockedAt?: string
  createdAt: string
}

export interface Release {
  id: string
  morgueId: string
  bodyId: string
  requestedBy?: ReleaseRequester
  authorizedBy?: string
  authorizedAt?: string
  releasedAt?: string
  status: ReleaseStatus
  observations?: string
  createdAt: string
}

export type ReleaseStatus = 'pendente' | 'autorizada' | 'concluida' | 'cancelada'

export interface ReleaseRequester {
  name?: string
  document?: string
  relationship?: string
}

export interface Belonging {
  id: string
  morgueId: string
  bodyId: string
  description: string
  quantity: number
  condition?: string
  delivered: boolean
  deliveredTo?: string
  deliveredAt?: string
  createdAt: string
}

export interface AuditLog {
  id: string
  morgueId?: string
  morgueName?: string
  userId?: string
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
  total: number
  page: number
  limit: number
}

export interface LoginResponse {
  token: string
  user: User
}

export interface DashboardStats {
  totalBodies: number
  chambersOccupancy: string
  unidentifiedBodies: number
  pendingReleases: number
  chambersUsage: { used: number; total: number }
}
