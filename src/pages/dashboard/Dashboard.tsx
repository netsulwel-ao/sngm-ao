import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { getCadaveres } from '../../services/body.service'
import { getCamaras } from '../../services/chamber.service'
import { getAutopsies } from '../../services/autopsy.service'

export function Dashboard() {
  const navigate = useNavigate()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    navigate('/login')
    return null
  }

  const { data: cadaveresData, isLoading: cadaveresLoading } = useQuery({
    queryKey: ['cadaveres'],
    queryFn: () => getCadaveres({ limit: 100 }),
    enabled: isAuthenticated,
  })

  const { data: camarasData, isLoading: camarasLoading } = useQuery({
    queryKey: ['camaras'],
    queryFn: () => getCamaras(),
    enabled: isAuthenticated,
  })

  const { data: autopsiesData, isLoading: autopsiesLoading } = useQuery({
    queryKey: ['autopsias'],
    queryFn: () => getAutopsies({ limit: 100 }),
    enabled: isAuthenticated,
  })

  const totalBodies = cadaveresData?.total ?? cadaveresData?.pagination?.total ?? cadaveresData?.data?.length ?? 0
  const camaras = Array.isArray(camarasData) ? camarasData : []
  const totalPositions = camaras.reduce((acc, ch) => acc + (ch.gavetas?.length ?? 0), 0)
  const occupiedPositions = camaras.reduce((acc, ch) => {
    const occupied = ch.gavetas?.filter((g) => (g.cadaveres?.length ?? 0) > 0 || g.status === 'ocupada').length ?? 0
    return acc + occupied
  }, 0)
  const availablePositions = Math.max(0, totalPositions - occupiedPositions)
  const occupancyPercent = totalPositions > 0 ? Math.round((availablePositions / totalPositions) * 100) : 0
  const pendingAutopsies = (autopsiesData?.data || []).filter(a => a.status !== 'concluida').length || 0
  const permanenciaMedia = 12.4 // Simulado por enquanto

  if (cadaveresLoading || camarasLoading || autopsiesLoading) {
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
        <div className="flex gap-2">
          <button className="w-full sm:w-auto h-10 px-6 bg-primary text-on-primary font-label-md text-label-md rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
            <span className="material-symbols-outlined text-[18px]">download</span>
            Exportar Relatório
          </button>
        </div>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        <div className="bg-surface-container-lowest clinical-shadow p-6 rounded-xl border border-outline-variant transition-transform hover:-translate-y-1">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-primary/10 text-primary rounded-xl">
              <span className="material-symbols-outlined">person_remove</span>
            </div>
            <span className="text-status-occupied font-label-sm text-label-sm">+4% vs anterior</span>
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant uppercase">Corpos em Conservação</h3>
          <p className="font-display-lg text-display-lg text-primary mt-2">{totalBodies}</p>
          <div className="mt-4 w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
            <div className="h-full bg-primary" style={{ width: '72%' }} />
          </div>
        </div>

        <div className="bg-surface-container-lowest clinical-shadow p-6 rounded-xl border border-outline-variant transition-transform hover:-translate-y-1">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-status-available/10 text-status-available rounded-xl">
              <span className="material-symbols-outlined">meeting_room</span>
            </div>
            <span className="text-error font-label-sm text-label-sm">Crítico em Luanda</span>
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
            <span className="text-status-overcapacity font-label-sm text-label-sm font-bold uppercase">Urgente</span>
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant uppercase">Autópsias Pendentes</h3>
          <p className="font-display-lg text-display-lg text-on-surface mt-2">{pendingAutopsies}</p>
          <div className="mt-4 w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
            <div className="h-full bg-status-overcapacity" style={{ width: '45%' }} />
          </div>
        </div>

        <div className="bg-surface-container-lowest clinical-shadow p-6 rounded-xl border border-outline-variant transition-transform hover:-translate-y-1">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-secondary/10 text-secondary rounded-xl">
              <span className="material-symbols-outlined">schedule</span>
            </div>
            <span className="text-on-surface-variant font-label-sm text-label-sm">Estável</span>
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant uppercase">Permanência Média</h3>
          <p className="font-display-lg text-display-lg text-on-surface mt-2">{permanenciaMedia} <span className="text-body-md">dias</span></p>
          <div className="mt-4 w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
            <div className="h-full bg-secondary" style={{ width: '60%' }} />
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
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 bg-surface-container rounded-xl border border-outline-variant">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-status-available"></span>
                <span className="text-[12px] font-label-md text-on-surface-variant">Livre</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-status-overcapacity"></span>
                <span className="text-[12px] font-label-md text-on-surface-variant">Alerta</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-status-occupied"></span>
                <span className="text-[12px] font-label-md text-on-surface-variant">Crítico</span>
              </div>
            </div>
          </div>
          <div className="h-[300px] md:h-[480px] w-full bg-surface-container rounded-xl relative overflow-hidden flex items-center justify-center border border-outline-variant/50">
            <img alt="Mapa de Angola" className="w-full h-full object-cover opacity-60" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCkgjiv23rAEBGgpHjOeRXk7JZLAcpRl1QlQnqnNT-f9ygEZ0C_zTt5t48fT_V9CPFMKVWTj4H-3WtvSYeXDpUDRPnQWPRnOsIB047pcHf74HSiP79sTrc0yDImFXI8dYHPEtk1w7muIjmQFbNTG1Uw96lSBcjkDKmWN6cQDgUg0LVoVG6--q7ERfdVWP_c8VW1Vc83ZM__uaRCgXsm3LXMWcBZKGNyiO_68v9TgttWFE_Vz4MFKXuMZ3eLELj7Q02MfQ7a9rzmDKXtg" />
            <div className="absolute top-[35%] left-[20%] md:top-[40%] md:left-[25%] p-2 md:p-3 bg-status-occupied text-white rounded-lg md:rounded-xl shadow-xl animate-bounce flex flex-col cursor-pointer border-2 border-white/20">
              <span className="text-[8px] md:text-[10px] font-bold uppercase tracking-widest opacity-80">Luanda</span>
              <span className="text-[11px] md:text-[14px] font-bold">98% Ocupado</span>
            </div>
            <div className="absolute top-[55%] left-[30%] md:top-[60%] md:left-[35%] p-2 md:p-3 bg-status-overcapacity text-white rounded-lg md:rounded-xl shadow-xl flex flex-col cursor-pointer border-2 border-white/20">
              <span className="text-[8px] md:text-[10px] font-bold uppercase tracking-widest opacity-80">Benguela</span>
              <span className="text-[11px] md:text-[14px] font-bold">82% Alerta</span>
            </div>
            <div className="absolute top-[45%] left-[55%] md:top-[50%] md:left-[60%] p-2 md:p-3 bg-status-available text-white rounded-lg md:rounded-xl shadow-xl flex flex-col cursor-pointer border-2 border-white/20">
              <span className="text-[8px] md:text-[10px] font-bold uppercase tracking-widest opacity-80">Huambo</span>
              <span className="text-[11px] md:text-[14px] font-bold">45% Livre</span>
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          <div className="bg-surface-container-lowest clinical-shadow p-6 rounded-xl border border-outline-variant flex-1">
            <h2 className="font-headline-md text-headline-md text-primary mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-error">report_problem</span>
              Alertas Críticos
            </h2>
            <div className="space-y-4">
              <div className="p-4 bg-error-container/20 border-l-4 border-error rounded-r-xl">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-label-md text-label-md font-bold text-on-error-container">H. Américo Boavida</span>
                  <span className="text-[10px] bg-error text-white px-2 py-0.5 rounded font-bold">98%</span>
                </div>
                <p className="text-[12px] text-on-surface-variant leading-relaxed">Capacidade atingida. Transferências recomendadas para Cacuaco.</p>
              </div>
              <div className="p-4 bg-status-overcapacity/10 border-l-4 border-status-overcapacity rounded-r-xl">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-label-md text-label-md font-bold text-on-tertiary-fixed-variant">Morgue Central Huambo</span>
                  <span className="text-[10px] bg-status-overcapacity text-white px-2 py-0.5 rounded font-bold">87%</span>
                </div>
                <p className="text-[12px] text-on-surface-variant leading-relaxed">Aumento repentino de entradas. Monitorizar refrigeração.</p>
              </div>
              <div className="p-4 bg-primary/10 border-l-4 border-primary rounded-r-xl">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-label-md text-label-md font-bold text-primary">Geral de Cabinda</span>
                  <span className="text-[10px] bg-primary text-white px-2 py-0.5 rounded font-bold uppercase">Manut.</span>
                </div>
                <p className="text-[12px] text-on-surface-variant leading-relaxed">Setor B em manutenção preventiva durante 48h.</p>
              </div>
            </div>
            <button className="w-full mt-6 py-2.5 border border-outline text-on-surface-variant font-label-md text-label-md rounded-xl hover:bg-surface-container transition-colors">Ver Todos os Alertas</button>
          </div>

          <div className="bg-surface-container-lowest clinical-shadow p-6 rounded-xl border border-outline-variant">
            <h2 className="font-label-md text-label-md text-primary mb-6 uppercase tracking-wider">Causas de Óbito (Global)</h2>
            <div className="flex items-end justify-between h-32 gap-3 px-1">
              <div className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-primary/80 rounded-t-lg transition-all hover:bg-primary" style={{ height: '65%' }}></div>
                <span className="text-[9px] text-on-surface-variant text-center font-bold">Transm.</span>
              </div>
              <div className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-status-occupied/80 rounded-t-lg transition-all hover:bg-status-occupied" style={{ height: '45%' }}></div>
                <span className="text-[9px] text-on-surface-variant text-center font-bold">Trânsito</span>
              </div>
              <div className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-status-available/80 rounded-t-lg transition-all hover:bg-status-available" style={{ height: '85%' }}></div>
                <span className="text-[9px] text-on-surface-variant text-center font-bold">Naturais</span>
              </div>
              <div className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-secondary/80 rounded-t-lg transition-all hover:bg-secondary" style={{ height: '30%' }}></div>
                <span className="text-[9px] text-on-surface-variant text-center font-bold">Outros</span>
              </div>
            </div>
            <div className="mt-6 border-t border-outline-variant pt-4 flex justify-between items-center text-[11px] text-on-surface-variant">
              <span>Hoje, 08:30</span>
              <span className="material-symbols-outlined text-[16px] cursor-help">info</span>
            </div>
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
                  {(cadaveresData?.data || []).slice(0, 3).map((cadaver) => (
                    <tr key={cadaver.id} className="hover:bg-surface-container-low transition-colors group">
                      <td className="py-4 font-label-md text-primary whitespace-nowrap">#{cadaver.idUnicoNacional?.slice(-8) || 'REG-0000'}</td>
                      <td className="py-4 font-medium whitespace-nowrap">{cadaver.morgue?.nome || 'Hospital Geral'}</td>
                      <td className="py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase ${
                          cadaver.statusProcesso === 'liberado' 
                            ? 'bg-status-available/10 text-status-available' 
                            : cadaver.statusProcesso === 'em_autopsia' 
                              ? 'bg-status-overcapacity/10 text-status-overcapacity' 
                              : 'bg-status-occupied/10 text-status-occupied'
                        }`}>
                          {cadaver.statusProcesso || 'Identificado'}
                        </span>
                      </td>
                      <td className="py-4 whitespace-nowrap">{cadaver.dataHoraEntrada ? new Date(cadaver.dataHoraEntrada).toLocaleString('pt-AO') : 'Hoje, 09:12'}</td>
                      <td className="py-4 text-on-surface-variant whitespace-nowrap">Transferência</td>
                      <td className="py-4 text-right whitespace-nowrap">
                        <button className="text-primary hover:underline font-label-md">Detalhes</button>
                      </td>
                    </tr>
                  ))}
                  {(!cadaveresData?.data || cadaveresData.data.length === 0) && (
                    <>
                      <tr className="hover:bg-surface-container-low transition-colors group">
                        <td className="py-4 font-label-md text-primary whitespace-nowrap">#REG-24-0891</td>
                        <td className="py-4 font-medium whitespace-nowrap">Hospital Geral de Luanda</td>
                        <td className="py-4 whitespace-nowrap">
                          <span className="px-3 py-1 bg-status-occupied/10 text-status-occupied rounded-full text-[11px] font-bold uppercase">Identificado</span>
                        </td>
                        <td className="py-4 whitespace-nowrap">Hoje, 09:12</td>
                        <td className="py-4 text-on-surface-variant whitespace-nowrap">Transferência</td>
                        <td className="py-4 text-right whitespace-nowrap">
                          <button className="text-primary hover:underline font-label-md">Detalhes</button>
                        </td>
                      </tr>
                      <tr className="hover:bg-surface-container-low transition-colors group">
                        <td className="py-4 font-label-md text-primary whitespace-nowrap">#REG-24-0890</td>
                        <td className="py-4 font-medium whitespace-nowrap">Josina Machel</td>
                        <td className="py-4 whitespace-nowrap">
                          <span className="px-3 py-1 bg-status-overcapacity/10 text-status-overcapacity rounded-full text-[11px] font-bold uppercase">Pendente</span>
                        </td>
                        <td className="py-4 whitespace-nowrap">Hoje, 08:45</td>
                        <td className="py-4 text-on-surface-variant whitespace-nowrap">IML Externo</td>
                        <td className="py-4 text-right whitespace-nowrap">
                          <button className="text-primary hover:underline font-label-md">Detalhes</button>
                        </td>
                      </tr>
                    </>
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