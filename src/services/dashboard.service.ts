import { api } from './api'

export interface DashboardStats {
  totalCorpos: number
  vagasDisponiveis: number
  autopsiasPendentes: number
  permanenciaMedia: number
  ocupacaoPercent: number
  totalPosicoes: number
  posicoesOcupadas: number
}

export interface AlertaCritico {
  id: string
  morgueNome: string
  tipo: 'capacidade' | 'manutencao' | 'alerta'
  porcentagem?: number
  mensagem: string
  nivel: 'critico' | 'alerta' | 'info'
}

export interface CausaObitoStat {
  categoria: string
  total: number
  porcentagem: number
}

export interface OcupacaoProvincial {
  provincia: string
  ocupacao: number
  nivel: 'livre' | 'alerta' | 'critico'
  lat?: number
  lng?: number
}

/**
 * Busca estatísticas gerais do dashboard
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  try {
    const [cadaveresRes, camarasRes, autopsiasRes] = await Promise.all([
      api.get('/cadaveres', { params: { limit: 1000 } }),
      api.get('/camaras', { params: { limit: 1000 } }),
      api.get('/autopsias', { params: { limit: 1000 } }),
    ])

    const cadaveres = cadaveresRes.data.data || []
    const camaras = camarasRes.data.data || []
    const autopsias = autopsiasRes.data.data || []

    const totalCorpos = cadaveres.length
    const autopsiasPendentes = autopsias.filter((a: any) => a.status !== 'concluida').length

    const totalPosicoes = camaras.reduce((acc: number, ch: any) => {
      return acc + (ch.gavetas?.length || 0)
    }, 0)
    
    const posicoesOcupadas = camaras.reduce((acc: number, ch: any) => {
      return acc + (ch.gavetas?.filter((g: any) => g.status === 'ocupada' || g.cadaveres?.length > 0).length || 0)
    }, 0)
    
    const vagasDisponiveis = Math.max(0, totalPosicoes - posicoesOcupadas)
    const ocupacaoPercent = totalPosicoes > 0 ? Math.round((vagasDisponiveis / totalPosicoes) * 100) : 0

    const agora = new Date()
    const permanencias = cadaveres
      .filter((c: any) => c.dataHoraEntrada && c.statusProcesso !== 'liberado')
      .map((c: any) => {
        const entrada = new Date(c.dataHoraEntrada)
        return (agora.getTime() - entrada.getTime()) / (1000 * 60 * 60 * 24)
      })
    
    const permanenciaMedia = permanencias.length > 0
      ? permanencias.reduce((a: number, b: number) => a + b, 0) / permanencias.length
      : 0

    return {
      totalCorpos,
      vagasDisponiveis,
      autopsiasPendentes,
      permanenciaMedia: Math.round(permanenciaMedia * 10) / 10,
      ocupacaoPercent,
      totalPosicoes,
      posicoesOcupadas
    }
  } catch (error) {
    throw error
  }
}

/**
 * Busca alertas críticos
 */
export async function getAlertasCriticos(): Promise<AlertaCritico[]> {
  try {
    return []
  } catch (error) {
    return []
  }
}

/**
 * Busca estatísticas de causas de óbito
 */
export async function getCausasObito(): Promise<CausaObitoStat[]> {
  try {
    const { data } = await api.get('/cadaveres', { params: { limit: 1000 } })
    const cadaveres = data.data || []

    const causas: Record<string, number> = {}
    cadaveres.forEach((c: any) => {
      const causa = c.causaProvavelObito || 'Não especificada'
      causas[causa] = (causas[causa] || 0) + 1
    })

    const total = cadaveres.length || 1
    return Object.entries(causas).map(([categoria, qtd]) => ({
      categoria,
      total: qtd,
      porcentagem: Math.round((qtd / total) * 100)
    })).sort((a, b) => b.total - a.total)
  } catch (error) {
    return []
  }
}

/**
 * Busca ocupação por província
 */
export async function getOcupacaoProvincial(): Promise<OcupacaoProvincial[]> {
  try {
    const { data } = await api.get('/dashboard/ocupacao-provincial')
    
    if (!data.success || !data.data) {
      return []
    }

    return data.data || []
  } catch (error) {
    return []
  }
}

export const dashboardService = {
  getDashboardStats,
  getAlertasCriticos,
  getCausasObito,
  getOcupacaoProvincial
}
