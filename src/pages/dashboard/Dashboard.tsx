import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { usePermissions } from '../../hooks/usePermissions'
import { PermissionGate } from '../../components/common/PermissionGate'
import { getCadaveres } from '../../services/body.service'
import { getDashboardStats, getCausasObito, getOcupacaoProvincial } from '../../services/dashboard.service'

export function Dashboard() {
  const navigate = useNavigate()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const { can } = usePermissions()

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    navigate('/login')
    return null
  }

  // Buscar estatísticas do dashboard
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: getDashboardStats,
    enabled: isAuthenticated,
  })

  // Buscar cadáveres recentes para tabela
  const { data: cadaveresData, isLoading: cadaveresLoading } = useQuery({
    queryKey: ['cadaveres-recentes'],
    queryFn: () => getCadaveres({ limit: 5, page: 1 }),
    enabled: isAuthenticated,
  })

  // Buscar causas de óbito
  const { data: causasObito, isLoading: causasLoading } = useQuery({
    queryKey: ['causas-obito'],
    queryFn: getCausasObito,
    enabled: isAuthenticated,
  })

  // Buscar ocupação provincial
  const { data: ocupacaoProvincial, isLoading: ocupacaoLoading } = useQuery({
    queryKey: ['ocupacao-provincial'],
    queryFn: getOcupacaoProvincial,
    enabled: isAuthenticated,
  })

  const totalBodies = stats?.totalCorpos || 0
  const availablePositions = stats?.vagasDisponiveis || 0
  const pendingAutopsies = stats?.autopsiasPendentes || 0
  const permanenciaMedia = stats?.permanenciaMedia || 0
  const occupancyPercent = stats?.ocupacaoPercent || 0
  
  const topCausas = (causasObito || []).slice(0, 4)
  const maxCausas = topCausas.length > 0 ? Math.max(...topCausas.map(c => c.total)) : 1

  if (statsLoading || cadaveresLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-surface-container-high rounded w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-surface-container-high rounded-xl" />)}
        </div>
      </div>
    )
  }

  return (
    <>
      <header className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-1">Painel Nacional de Monitorização</h1>
          <p className="font-body-md md:font-body-lg text-on-surface-variant">Monitorização centralizada das unidades hospitalares e morgues em Angola.</p>
        </div>
        <PermissionGate permission="relatorios.exportar">
          <div className="flex gap-2">
            <button className="w-full sm:w-auto h-10 px-6 bg-primary text-on-primary font-label-md text-label-md rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
              <span className="material-symbols-outlined text-[18px]">download</span>
              Exportar Relatório
            </button>
          </div>
        </PermissionGate>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        <div className="bg-surface-container-lowest clinical-shadow p-6 rounded-xl border border-outline-variant transition-transform hover:-translate-y-1">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-primary/10 text-primary rounded-xl">
              <span className="material-symbols-outlined">person_remove</span>
            </div>
            {totalBodies > 0 && (
              <span className="text-on-surface-variant font-label-sm text-label-sm">
                {totalBodies} {totalBodies === 1 ? 'corpo' : 'corpos'}
              </span>
            )}
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant uppercase">Corpos em Conservação</h3>
          <p className="font-display-lg text-display-lg text-primary mt-2">{totalBodies}</p>
          <div className="mt-4 w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
            <div className="h-full bg-primary" style={{ width: totalBodies > 0 ? '100%' : '0%' }} />
          </div>
        </div>

        <div className="bg-surface-container-lowest clinical-shadow p-6 rounded-xl border border-outline-variant transition-transform hover:-translate-y-1">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-status-available/10 text-status-available rounded-xl">
              <span className="material-symbols-outlined">meeting_room</span>
            </div>
            <span className={`font-label-sm text-label-sm ${availablePositions < 5 ? 'text-error' : 'text-status-available'}`}>
              {availablePositions < 5 ? 'Crítico' : 'Disponível'}
            </span>
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant uppercase">Vagas Disponíveis</h3>
          <p className="font-display-lg text-display-lg text-status-available mt-2">{availablePositions}</p>
          <div className="mt-4 w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
            <div className="h-full bg-status-available" style={{ width: `${occupancyPercent}%` }} />
          </div>
        </div>

        <div className="bg-surface-container-lowest clinical-shadow p-6 rounded-xl border border-outline-variant transition-transform hover:-translate-y-1">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-status-overcapacity/10 text-status-overcapacity rounded-xl">
              <span className="material-symbols-outlined">biotech</span>
            </div>
            <span className={`font-label-sm text-label-sm font-bold uppercase ${pendingAutopsies > 3 ? 'text-status-overcapacity' : 'text-on-surface-variant'}`}>
              {pendingAutopsies > 3 ? 'Urgente' : pendingAutopsies > 0 ? 'Pendente' : 'Normal'}
            </span>
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant uppercase">Autópsias Pendentes</h3>
          <p className="font-display-lg text-display-lg text-on-surface mt-2">{pendingAutopsies}</p>
          <div className="mt-4 w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
            <div className="h-full bg-status-overcapacity" style={{ width: pendingAutopsies > 0 ? `${Math.min((pendingAutopsies / 5) * 100, 100)}%` : '0%' }} />
          </div>
        </div>

        <div className="bg-surface-container-lowest clinical-shadow p-6 rounded-xl border border-outline-variant transition-transform hover:-translate-y-1">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-secondary/10 text-secondary rounded-xl">
              <span className="material-symbols-outlined">schedule</span>
            </div>
            <span className="text-on-surface-variant font-label-sm text-label-sm">
              {permanenciaMedia <= 3 ? 'Normal' : permanenciaMedia <= 7 ? 'Atenção' : 'Alto'}
            </span>
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant uppercase">Permanência Média</h3>
          <p className="font-display-lg text-display-lg text-on-surface mt-2">
            {permanenciaMedia > 0 ? permanenciaMedia : 0} <span className="text-body-md">dias</span>
          </p>
          <div className="mt-4 w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
            <div className="h-full bg-secondary" style={{ width: permanenciaMedia > 0 ? `${Math.min((permanenciaMedia / 10) * 100, 100)}%` : '0%' }} />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 bg-surface-container-lowest clinical-shadow p-4 md:p-6 rounded-xl border border-outline-variant">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="font-headline-md text-headline-md text-primary">Ocupação Provincial</h2>
              <p className="font-label-md text-label-md text-on-surface-variant">Distribuição geográfica por nível de alerta</p>
            </div>
          </div>
          <div className="h-[300px] md:h-[480px] w-full bg-surface-container rounded-xl relative overflow-hidden">
            {ocupacaoLoading ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-on-surface-variant">Carregando dados provinciais...</p>
                </div>
              </div>
            ) : ocupacaoProvincial && ocupacaoProvincial.length > 0 ? (
              <div className="p-6 h-full overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {ocupacaoProvincial.map((prov, index) => {
                    const nivelColor = 
                      prov.nivel === 'critico' ? 'bg-error text-on-error' :
                      prov.nivel === 'alerta' ? 'bg-status-overcapacity text-on-primary' :
                      'bg-status-available text-on-primary'
                    
                    const nivelIcon = 
                      prov.nivel === 'critico' ? 'warning' :
                      prov.nivel === 'alerta' ? 'error_outline' :
                      'check_circle'
                    
                    const nivelTexto = 
                      prov.nivel === 'critico' ? 'CRÍTICO' :
                      prov.nivel === 'alerta' ? 'ALERTA' :
                      'LIVRE'

                    return (
                      <div 
                        key={index}
                        className="bg-surface-container-high p-4 rounded-lg border-2 transition-all hover:shadow-lg hover:-translate-y-1 cursor-pointer"
                        style={{ 
                          borderColor: prov.nivel === 'critico' ? 'rgb(var(--md-sys-color-error))' :
                                      prov.nivel === 'alerta' ? 'rgb(var(--md-sys-color-status-overcapacity))' :
                                      'rgb(var(--md-sys-color-status-available))'
                        }}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <h3 className="font-label-lg text-on-surface font-bold">{prov.provincia}</h3>
                          <span className={`${nivelColor} px-2 py-1 rounded-full text-[10px] font-bold flex items-center gap-1`}>
                            <span className="material-symbols-outlined text-[14px]">{nivelIcon}</span>
                            {nivelTexto}
                          </span>
                        </div>
                        
                        <div className="space-y-2 mb-3">
                          <div className="flex justify-between text-sm">
                            <span className="text-on-surface-variant">Ocupação:</span>
                            <span className="text-on-surface font-bold">{prov.ocupacao}%</span>
                          </div>
                          <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                            <div 
                              className={`h-full transition-all ${
                                prov.nivel === 'critico' ? 'bg-error' :
                                prov.nivel === 'alerta' ? 'bg-status-overcapacity' :
                                'bg-status-available'
                              }`}
                              style={{ width: `${prov.ocupacao}%` }}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <div className="bg-surface-container p-2 rounded">
                            <p className="text-on-surface-variant">Ocupação</p>
                            <p className="text-on-surface font-bold">{prov.ocupacao || 0}%</p>
                          </div>
                          <div className="bg-surface-container p-2 rounded">
                            <p className="text-on-surface-variant">Total</p>
                            <p className="text-on-surface font-bold">{prov.ocupacao || 0}</p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
                
                <div className="mt-6 pt-4 border-t border-outline-variant flex items-center justify-between">
                  <div className="flex gap-4 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-status-available"></div>
                      <span className="text-on-surface-variant">Livre (&lt;60%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-status-overcapacity"></div>
                      <span className="text-on-surface-variant">Alerta (60-79%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-error"></div>
                      <span className="text-on-surface-variant">Crítico (≥80%)</span>
                    </div>
                  </div>
                  <span className="text-on-surface-variant text-xs">
                    Atualizado: {new Date().toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center p-8">
                  <span className="material-symbols-outlined text-6xl text-on-surface-variant opacity-30 mb-4">location_off</span>
                  <h3 className="font-headline-sm text-on-surface-variant mb-2">Sem Dados Provinciais</h3>
                  <p className="text-body-sm text-on-surface-variant/70">
                    Nenhuma província com morgues cadastradas encontrada
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          <div className="bg-surface-container-lowest clinical-shadow p-6 rounded-xl border border-outline-variant flex-1">
            <h2 className="font-headline-md text-headline-md text-primary mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-error">report_problem</span>
              Alertas Críticos
            </h2>
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <span className="material-symbols-outlined text-6xl text-status-available opacity-30 mb-4">check_circle</span>
              <h3 className="font-headline-sm text-on-surface-variant mb-2">Nenhum Alerta Ativo</h3>
              <p className="text-body-sm text-on-surface-variant/70 max-w-xs">
                Todas as morgues estão operando normalmente sem alertas críticos
              </p>
            </div>
          </div>

          <div className="bg-surface-container-lowest clinical-shadow p-6 rounded-xl border border-outline-variant">
            <h2 className="font-label-md text-label-md text-primary mb-6 uppercase tracking-wider">Causas de Óbito (Global)</h2>
            {causasLoading ? (
              <div className="h-32 bg-surface-container rounded-xl animate-pulse" />
            ) : topCausas.length > 0 ? (
              <>
                <div className="flex items-end justify-between h-32 gap-3 px-1">
                  {topCausas.map((causa, idx) => {
                    const altura = (causa.total / maxCausas) * 100
                    const cores = ['primary', 'status-occupied', 'status-available', 'secondary']
                    const cor = cores[idx % cores.length]
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                        <div 
                          className={`w-full bg-${cor}/80 rounded-t-lg transition-all hover:bg-${cor} cursor-help`} 
                          style={{ height: `${altura}%` }}
                          title={`${causa.categoria}: ${causa.total} (${causa.porcentagem}%)`}
                        />
                        <span className="text-[9px] text-on-surface-variant text-center font-bold truncate w-full px-1">
                          {causa.categoria.length > 10 ? causa.categoria.substring(0, 10) + '.' : causa.categoria}
                        </span>
                      </div>
                    )
                  })}
                </div>
                <div className="mt-6 border-t border-outline-variant pt-4 flex justify-between items-center text-[11px] text-on-surface-variant">
                  <span>Atualizado: {new Date().toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}</span>
                  <span className="material-symbols-outlined text-[16px] cursor-help" title="Dados baseados em registros de cadáveres">info</span>
                </div>
              </>
            ) : (
              <div className="h-32 flex items-center justify-center text-on-surface-variant">
                <div className="text-center">
                  <span className="material-symbols-outlined text-4xl opacity-50">bar_chart</span>
                  <p className="text-sm mt-2">Sem dados disponíveis</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="col-span-12 bg-surface-container-lowest clinical-shadow p-4 md:p-6 rounded-xl border border-outline-variant">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <div>
              <h2 className="font-headline-md text-headline-md text-primary">Registos em Tempo Real</h2>
              <p className="font-label-md text-label-md text-on-surface-variant">Últimas movimentações no sistema nacional</p>
            </div>
            <div className="flex gap-2">
              <select className="h-10 w-full md:w-auto text-[12px] rounded-xl border-outline-variant bg-surface-container px-4 font-label-md">
                <option>Todas as Províncias</option>
                <option>Luanda</option>
                <option>Benguela</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto -mx-4 md:mx-0">
            <div className="inline-block min-w-full align-middle px-4 md:px-0">
              <table className="min-w-full text-left">
                <thead>
                  <tr className="border-b border-outline-variant text-on-surface-variant font-label-sm text-label-sm uppercase tracking-widest">
                    <th className="pb-4 font-bold whitespace-nowrap">ID Registo</th>
                    <th className="pb-4 font-bold whitespace-nowrap">Unidade Hospitalar</th>
                    <th className="pb-4 font-bold whitespace-nowrap">Estado</th>
                    <th className="pb-4 font-bold whitespace-nowrap">Data/Hora</th>
                    <th className="pb-4 font-bold whitespace-nowrap">Tipo</th>
                    <th className="pb-4 text-right font-bold whitespace-nowrap">Ações</th>
                  </tr>
                </thead>
                <tbody className="text-[14px] text-on-surface divide-y divide-outline-variant/30">
                  {(cadaveresData?.data || []).slice(0, 5).map((cadaver) => (
                      <tr key={cadaver.id} className="hover:bg-surface-container-low transition-colors group">
                        <td className="py-4 font-label-md text-primary whitespace-nowrap">#{cadaver.idUnicoNacional?.slice(-8) || cadaver.id?.slice(-8) || 'N/A'}</td>
                        <td className="py-4 font-medium whitespace-nowrap">{cadaver.morgue?.nome || 'Não especificado'}</td>
                        <td className="py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase ${
                            cadaver.statusProcesso === 'liberado' 
                              ? 'bg-status-available/10 text-status-available' 
                              : cadaver.statusProcesso === 'em_autopsia' 
                                ? 'bg-status-overcapacity/10 text-status-overcapacity' 
                                : 'bg-status-occupied/10 text-status-occupied'
                          }`}>
                            {cadaver.statusProcesso || 'aguardando'}
                          </span>
                        </td>
                        <td className="py-4 whitespace-nowrap">
                          {cadaver.dataHoraEntrada ? new Date(cadaver.dataHoraEntrada).toLocaleString('pt-AO', { 
                            day: '2-digit', 
                            month: '2-digit', 
                            year: 'numeric',
                            hour: '2-digit', 
                            minute: '2-digit' 
                          }) : 'Não registrado'}
                        </td>
                        <td className="py-4 text-on-surface-variant whitespace-nowrap">{cadaver.proveniencia || 'Entrada direta'}</td>
                        <td className="py-4 text-right whitespace-nowrap">
                          <button 
                            onClick={() => navigate(`/bodies/${cadaver.id}`)}
                            className="text-primary hover:underline font-label-md"
                          >
                            Detalhes
                          </button>
                        </td>
                      </tr>
                  ))}
                  {(!cadaveresData?.data || cadaveresData.data.length === 0) && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center">
                        <div className="flex flex-col items-center gap-3 text-on-surface-variant">
                          <span className="material-symbols-outlined text-5xl opacity-30">inbox</span>
                          <p className="text-sm">Nenhum registro encontrado</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <div className="mt-6 flex justify-center">
            <button className="px-6 py-2 text-on-surface-variant font-label-md text-label-md flex items-center gap-2 hover:text-primary transition-colors hover:bg-surface-container rounded-full">
              Ver histórico completo
              <span className="material-symbols-outlined text-[18px]">keyboard_arrow_down</span>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}