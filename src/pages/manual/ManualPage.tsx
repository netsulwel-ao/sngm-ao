import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Icon } from '../../components/common/Icon'

interface Secao {
  id: string
  titulo: string
  icone: string
}

const SECOES: Secao[] = [
  { id: 'introducao', titulo: 'Introdução', icone: 'info' },
  { id: 'autenticacao', titulo: 'Autenticação e Acesso', icone: 'login' },
  { id: 'perfis-acesso', titulo: 'Perfis de Acesso', icone: 'admin_panel_settings' },
  { id: 'dashboard', titulo: 'Dashboard', icone: 'dashboard' },
  { id: 'cadaveres', titulo: 'Cadáveres', icone: 'users' },
  { id: 'camaras', titulo: 'Câmaras e Gavetas', icone: 'ac_unit' },
  { id: 'autopsias', titulo: 'Autópsias', icone: 'biotech' },
  { id: 'liberacao', titulo: 'Liberação', icone: 'file' },
  { id: 'identificacao', titulo: 'Identificação', icone: 'fingerprint' },
  { id: 'blocos', titulo: 'Blocos de Processos', icone: 'folder_open' },
  { id: 'relatorios', titulo: 'Relatórios e Estatísticas', icone: 'assessment' },
  { id: 'administracao', titulo: 'Administração', icone: 'settings' },
]

function IconOK() {
  return <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400"><svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg></span>
}

function ConteudoSecao({ id }: { id: string }) {
  switch (id) {
    case 'introducao':
      return (
        <div className="space-y-4">
          <p className="text-on-surface-variant leading-relaxed">
            O <strong>SNGM-AO</strong> (Sistema Nacional de Gestão de Morgues de Angola) é uma plataforma
            digital desenvolvida para modernizar a gestão de morgues em todo o território nacional.
          </p>
          <p className="text-on-surface-variant leading-relaxed">
            O sistema permite o registo e acompanhamento de cadáveres, gestão de câmaras frigoríficas,
            realização de autópsias, emissão de guias de saída, identificação de corpos, e geração de
            relatórios estatísticos — tudo centralizado numa única plataforma segura.
          </p>
          <h4 className="font-bold text-on-surface mt-4">Objectivos do Sistema</h4>
          <ul className="list-disc list-inside text-on-surface-variant space-y-1">
            <li>Garantir a rastreabilidade de todos os corpos desde a entrada até à liberação</li>
            <li>Otimizar a alocação de recursos nas câmaras frigoríficas</li>
            <li>Facilitar a comunicação entre as equipas técnicas e administrativas</li>
            <li>Gerar dados estatísticos para tomada de decisões</li>
            <li>Assegurar a conformidade legal com os regulamentos do Ministério da Saúde</li>
          </ul>
          <h4 className="font-bold text-on-surface mt-4">Público-Alvo</h4>
          <ul className="list-disc list-inside text-on-surface-variant space-y-1">
            <li>Administradores de morgues</li>
            <li>Médicos legistas e patologistas</li>
            <li>Técnicos de morgue</li>
            <li>Equipas de identificação forense</li>
            <li>Gestores hospitalares e do Ministério da Saúde</li>
          </ul>
        </div>
      )

    case 'autenticacao':
      return (
        <div className="space-y-4">
          <p className="text-on-surface-variant leading-relaxed">
            O acesso ao SNGM-AO é feito através de credenciais individuais (utilizador e palavra-passe)
            com autenticação de dois factores (MFA) para maior segurança.
          </p>
          <h4 className="font-bold text-on-surface mt-4">Como Aceder</h4>
          <ol className="list-decimal list-inside text-on-surface-variant space-y-2">
            <li>Abra o navegador e aceda ao endereço fornecido pela sua instituição</li>
            <li>No ecrã de login, introduza o seu e-mail institucional ou nome de utilizador</li>
            <li>Digite a sua palavra-passe</li>
            <li>Clique em <strong>Entrar</strong></li>
            <li>Se o MFA estiver activo, introduza o código de 6 dígitos enviado para o seu telemóvel</li>
          </ol>
          <h4 className="font-bold text-on-surface mt-4">Perfis de Acesso</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-on-surface-variant">
              <thead>
                <tr className="border-b border-outline-variant">
                  <th className="text-left py-2 font-bold text-on-surface">Perfil</th>
                  <th className="text-left py-2 font-bold text-on-surface">Descrição</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-4 font-semibold">Administrador</td>
                  <td className="py-2">Acesso total ao sistema, incluindo gestão de utilizadores e configurações</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-4 font-semibold">Médico Legista</td>
                  <td className="py-2">Pode realizar autópsias, emitir relatórios e consultar cadáveres</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-4 font-semibold">Técnico de Morgue</td>
                  <td className="py-2">Pode registar cadáveres, gerir câmaras e apoiar nas autópsias</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-4 font-semibold">Administrativo</td>
                  <td className="py-2">Pode emitir guias de saída e gerir documentação</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-semibold">Consultor</td>
                  <td className="py-2">Acesso apenas de leitura a relatórios e estatísticas</td>
                </tr>
              </tbody>
            </table>
          </div>
          <h4 className="font-bold text-on-surface mt-4">Resolução de Problemas</h4>
          <ul className="list-disc list-inside text-on-surface-variant space-y-1">
            <li><strong>Esqueceu a palavra-passe:</strong> Clique em "Esqueceu?" no ecrã de login e siga as instruções</li>
            <li><strong>Não recebe o código MFA:</strong> Contacte o administrador do sistema para reconfigurar o seu dispositivo</li>
            <li><strong>Conta bloqueada:</strong> Após 5 tentativas falhadas, a conta é bloqueada automaticamente. Contacte o administrador</li>
          </ul>
        </div>
      )

    case 'perfis-acesso':
      return (
        <div className="space-y-6">
          <p className="text-on-surface-variant leading-relaxed">
            O SNGM-AO possui <strong>10 perfis de acesso</strong> (excluindo o Super Administrador),
            cada um com permissões específicas para diferentes recursos e acções do sistema.
            Abaixo encontra a matriz completa de permissões por perfil.
          </p>

          <div className="overflow-x-auto pb-2">
            <table className="w-full text-sm border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b-2 border-outline-variant">
                  <th className="text-left py-3 pr-3 font-bold text-on-surface whitespace-nowrap">Recurso</th>
                  <th className="text-center py-3 px-1 font-bold text-on-surface text-[11px]">Recep.</th>
                  <th className="text-center py-3 px-1 font-bold text-on-surface text-[11px]">Téc.</th>
                  <th className="text-center py-3 px-1 font-bold text-on-surface text-[11px]">Méd.</th>
                  <th className="text-center py-3 px-1 font-bold text-on-surface text-[11px]">Admin Local</th>
                  <th className="text-center py-3 px-1 font-bold text-on-surface text-[11px]">Auditor Nac.</th>
                  <th className="text-center py-3 px-1 font-bold text-on-surface text-[11px]">Gestor MINSA</th>
                  <th className="text-center py-3 px-1 font-bold text-on-surface text-[11px]">Gestor Prov.</th>
                  <th className="text-center py-3 px-1 font-bold text-on-surface text-[11px]">Agente SIC</th>
                  <th className="text-center py-3 px-1 font-bold text-on-surface text-[11px]">Admin Nac.</th>
                  <th className="text-center py-3 px-1 font-bold text-on-surface text-[11px]">Magistrado</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-3 font-medium text-on-surface" colSpan={11}>Cadáveres</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Criar</td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Ler</td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Actualizar</td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Excluir</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Bloquear/Desbloquear</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                </tr>

                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-3 font-medium text-on-surface pt-4" colSpan={11}>Autópsias</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Criar / Realizar</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Ler</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Solicitar</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                </tr>

                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-3 font-medium text-on-surface pt-4" colSpan={11}>Relatórios de Autópsia</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Criar / Actualizar</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Ler</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                </tr>

                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-3 font-medium text-on-surface pt-4" colSpan={11}>Câmaras</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Criar / Actualizar / Excluir</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Ler</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>

                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-3 font-medium text-on-surface pt-4" colSpan={11}>Gavetas</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Criar / Actualizar / Excluir</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Ler</td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>

                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-3 font-medium text-on-surface pt-4" colSpan={11}>Temperatura</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Registar / Ler</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>

                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-3 font-medium text-on-surface pt-4" colSpan={11}>Pertences</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Criar / Actualizar</td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Ler</td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Devolver</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>

                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-3 font-medium text-on-surface pt-4" colSpan={11}>Familiares</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Criar / Actualizar</td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Ler</td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>

                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-3 font-medium text-on-surface pt-4" colSpan={11}>Guias de Saída</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Criar</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Ler</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                </tr>

                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-3 font-medium text-on-surface pt-4" colSpan={11}>Utilizadores</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Criar / Actualizar / Bloquear</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Ler</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>

                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-3 font-medium text-on-surface pt-4" colSpan={11}>Morgues</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Criar / Actualizar / Excluir</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Ler</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>

                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-3 font-medium text-on-surface pt-4" colSpan={11}>Logs de Auditoria</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Ler</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>

                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-3 font-medium text-on-surface pt-4" colSpan={11}>Dashboard</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Ler</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>

                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-3 font-medium text-on-surface pt-4" colSpan={11}>Relatórios</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Ler</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Exportar</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>

                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-3 font-medium text-on-surface pt-4" colSpan={11}>Configurações</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">Ler / Actualizar</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>

                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-3 font-medium text-on-surface pt-4" colSpan={11}>Roles (Funções)</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-1.5 pr-3 pl-6 text-on-surface-variant text-[12px]">CRUD Completo</td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                  <td className="text-center py-1.5"><IconOK /></td>
                  <td className="text-center py-1.5"><span className="text-on-surface-variant/30">—</span></td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="text-xs text-on-surface-variant italic mt-2">
            Legenda: <IconOK /> = Permissão concedida · — = Sem permissão · 
            <span className="font-semibold text-on-surface-variant"> Admin Nac.</span> = Administrador Nacional
          </p>

          <h4 className="font-bold text-on-surface mt-6">Resumo por Perfil</h4>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="border border-outline-variant rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-xs font-bold text-blue-700 dark:text-blue-300">R</span>
                <h5 className="font-bold text-on-surface">Recepcionista</h5>
              </div>
              <p className="text-xs text-on-surface-variant">Registo de cadáveres, pertences e familiares. Consulta de gavetas.</p>
            </div>

            <div className="border border-outline-variant rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded bg-green-100 dark:bg-green-900 flex items-center justify-center text-xs font-bold text-green-700 dark:text-green-300">T</span>
                <h5 className="font-bold text-on-surface">Técnico de Morgue</h5>
              </div>
              <p className="text-xs text-on-surface-variant">Gestão de câmaras, gavetas, temperatura, guias de saída e devolução de pertences.</p>
            </div>

            <div className="border border-outline-variant rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded bg-purple-100 dark:bg-purple-900 flex items-center justify-center text-xs font-bold text-purple-700 dark:text-purple-300">M</span>
                <h5 className="font-bold text-on-surface">Médico Legista</h5>
              </div>
              <p className="text-xs text-on-surface-variant">Realização de autópsias, emissão de relatórios e consulta de cadáveres.</p>
            </div>

            <div className="border border-outline-variant rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded bg-amber-100 dark:bg-amber-900 flex items-center justify-center text-xs font-bold text-amber-700 dark:text-amber-300">AL</span>
                <h5 className="font-bold text-on-surface">Administrador Local</h5>
              </div>
              <p className="text-xs text-on-surface-variant">Gestão completa da morgue: cadáveres, utilizadores, câmaras, auditoria e relatórios.</p>
            </div>

            <div className="border border-outline-variant rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded bg-cyan-100 dark:bg-cyan-900 flex items-center justify-center text-xs font-bold text-cyan-700 dark:text-cyan-300">AN</span>
                <h5 className="font-bold text-on-surface">Auditor Nacional</h5>
              </div>
              <p className="text-xs text-on-surface-variant">Acesso de leitura a todos os recursos do sistema, incluindo exportação de relatórios.</p>
            </div>

            <div className="border border-outline-variant rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-xs font-bold text-indigo-700 dark:text-indigo-300">GM</span>
                <h5 className="font-bold text-on-surface">Gestor MINSA</h5>
              </div>
              <p className="text-xs text-on-surface-variant">Visão estratégica nacional: morgues, relatórios, configurações e logs de auditoria.</p>
            </div>

            <div className="border border-outline-variant rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded bg-teal-100 dark:bg-teal-900 flex items-center justify-center text-xs font-bold text-teal-700 dark:text-teal-300">GP</span>
                <h5 className="font-bold text-on-surface">Gestor Provincial</h5>
              </div>
              <p className="text-xs text-on-surface-variant">Gestão de utilizadores e morgues da sua província, relatórios e auditoria.</p>
            </div>

            <div className="border border-outline-variant rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded bg-red-100 dark:bg-red-900 flex items-center justify-center text-xs font-bold text-red-700 dark:text-red-300">SIC</span>
                <h5 className="font-bold text-on-surface">Agente SIC</h5>
              </div>
              <p className="text-xs text-on-surface-variant">Investigação: bloqueio/desbloqueio de cadáveres, solicitação de autópsias e consulta.</p>
            </div>

            <div className="border border-outline-variant rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-xs font-bold text-slate-700 dark:text-slate-300">AN</span>
                <h5 className="font-bold text-on-surface">Administrador Nacional</h5>
              </div>
              <p className="text-xs text-on-surface-variant">Acesso total a todos os recursos, incluindo CRUD de roles, configurações e gestão nacional.</p>
            </div>

            <div className="border border-outline-variant rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded bg-violet-100 dark:bg-violet-900 flex items-center justify-center text-xs font-bold text-violet-700 dark:text-violet-300">MP</span>
                <h5 className="font-bold text-on-surface">Magistrado/Procuradores</h5>
              </div>
              <p className="text-xs text-on-surface-variant">Acesso judicial: bloqueio de cadáveres, solicitação de autópsias e consulta de relatórios.</p>
            </div>
          </div>
        </div>
      )

    case 'dashboard':
      return (
        <div className="space-y-4">
          <p className="text-on-surface-variant leading-relaxed">
            O Dashboard é a página inicial do sistema e apresenta um resumo visual do estado da morgue.
          </p>
          <h4 className="font-bold text-on-surface mt-4">Indicadores Principais</h4>
          <ul className="list-disc list-inside text-on-surface-variant space-y-1">
            <li><strong>Total de corpos:</strong> Número total de cadáveres registados</li>
            <li><strong>Câmaras ocupadas:</strong> Percentagem de ocupação das câmaras frigoríficas</li>
            <li><strong>Autópsias pendentes:</strong> Autópsias agendadas mas ainda não realizadas</li>
            <li><strong>Liberações do mês:</strong> Total de guias de saída emitidas no mês corrente</li>
          </ul>
          <h4 className="font-bold text-on-surface mt-4">Gráfico de Entradas Diárias</h4>
          <p className="text-on-surface-variant leading-relaxed">
            O gráfico de barras mostra o número de entradas de cadáveres nos últimos 30 dias,
            permitindo identificar tendências e picos de actividade.
          </p>
          <h4 className="font-bold text-on-surface mt-4">Alertas de Ocupação Provincial</h4>
          <p className="text-on-surface-variant leading-relaxed">
            O painel de alertas indica as províncias com níveis críticos de ocupação nas morgues,
            usando um sistema de semáforo:
          </p>
          <ul className="list-disc list-inside text-on-surface-variant space-y-1">
            <li><span className="text-green-600 font-bold">Verde:</span> Ocupação normal (inferior a 70%)</li>
            <li><span className="text-yellow-600 font-bold">Amarelo:</span> Ocupação elevada (entre 70% e 90%)</li>
            <li><span className="text-red-600 font-bold">Vermelho:</span> Ocupação crítica (superior a 90%)</li>
          </ul>
        </div>
      )

    case 'cadaveres':
      return (
        <div className="space-y-4">
          <p className="text-on-surface-variant leading-relaxed">
            O módulo de Cadáveres permite o registo, consulta e gestão de todos os corpos dados entrada na morgue.
          </p>
          <h4 className="font-bold text-on-surface mt-4">Registar um Cadáver</h4>
          <ol className="list-decimal list-inside text-on-surface-variant space-y-2">
            <li>No menu lateral, clique em <strong>Cadáveres</strong></li>
            <li>Clique no botão <strong>Novo Registo</strong></li>
            <li>Preencha os dados obrigatórios: nome (se identificado), data de entrada, origem, morgue e câmara</li>
            <li>Se o corpo não estiver identificado, seleccione "Não Identificado"</li>
            <li>Clique em <strong>Salvar</strong> para concluir o registo</li>
          </ol>
          <h4 className="font-bold text-on-surface mt-4">Funcionalidades</h4>
          <ul className="list-disc list-inside text-on-surface-variant space-y-1">
            <li><strong>Pesquisa:</strong> Filtre por nome, data, morgue ou estado</li>
            <li><strong>Detalhes:</strong> Visualize informações completas, incluindo fotos e documentos</li>
            <li><strong>Edição:</strong> Actualize dados do cadáver (apenas utilizadores autorizados)</li>
            <li><strong>Bloqueio:</strong> Bloqueie o registo para impedir alterações indevidas</li>
            <li><strong>Histórico:</strong> Consulte todas as movimentações do corpo na morgue</li>
          </ul>
          <h4 className="font-bold text-on-surface mt-4">Estados do Cadáver</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-on-surface-variant">
              <thead>
                <tr className="border-b border-outline-variant">
                  <th className="text-left py-2 font-bold text-on-surface">Estado</th>
                  <th className="text-left py-2 font-bold text-on-surface">Significado</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-4">Entrada</td><td className="py-2">Corpo acabou de dar entrada</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-4">Em Autópsia</td><td className="py-2">Está a ser submetido a autópsia</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-4">Aguardando Liberação</td><td className="py-2">Autópsia concluída, disponível para saída</td>
                </tr>
                <tr className="border-b border-outline-variant/30">
                  <td className="py-2 pr-4">Liberado</td><td className="py-2">Corpo entregue aos familiares</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">Bloqueado</td><td className="py-2">Registo bloqueado sem possibilidade de edição</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )

    case 'camaras':
      return (
        <div className="space-y-4">
          <p className="text-on-surface-variant leading-relaxed">
            Este módulo permite a gestão das câmaras frigoríficas e gavetas, incluindo a alocação
            de corpos e monitorização de temperatura.
          </p>
          <h4 className="font-bold text-on-surface mt-4">Painel de Câmaras</h4>
          <p className="text-on-surface-variant leading-relaxed">
            O painel apresenta uma vista geral de todas as câmaras, com a indicação visual
            da ocupação de cada gaveta. As gavetas ocupadas são identificadas com o nome do
            cadáver e a data de entrada.
          </p>
          <h4 className="font-bold text-on-surface mt-4">Alocar um Corpo</h4>
          <ol className="list-decimal list-inside text-on-surface-variant space-y-2">
            <li>Aceda a <strong>Câmaras e Gavetas</strong> no menu lateral</li>
            <li>Seleccione a câmara pretendida</li>
            <li>Clique numa gaveta vazia (indicada a verde)</li>
            <li>Seleccione o cadáver a alocar na lista</li>
            <li>Confirme a operação</li>
          </ol>
          <h4 className="font-bold text-on-surface mt-4">Monitorização de Temperatura</h4>
          <p className="text-on-surface-variant leading-relaxed">
            O sistema regista automaticamente as leituras de temperatura de cada câmara.
            Valores fora do intervalo ideal (2°C a 8°C) geram alertas no Dashboard.
          </p>
        </div>
      )

    case 'autopsias':
      return (
        <div className="space-y-4">
          <p className="text-on-surface-variant leading-relaxed">
            O módulo de Autópsias permite o agendamento, realização e emissão de relatórios
            de exames necropsíacos.
          </p>
          <h4 className="font-bold text-on-surface mt-4">Agendar uma Autópsia</h4>
          <ol className="list-decimal list-inside text-on-surface-variant space-y-2">
            <li>No menu lateral, clique em <strong>Autópsias</strong></li>
            <li>Clique em <strong>Agendar</strong></li>
            <li>Seleccione o cadáver e o médico legista responsável</li>
            <li>Defina a data e hora do exame</li>
            <li>Clique em <strong>Salvar</strong></li>
          </ol>
          <h4 className="font-bold text-on-surface mt-4">Realizar Autópsia</h4>
          <p className="text-on-surface-variant leading-relaxed">
            Durante a autópsia, o médico legista pode registar:
          </p>
          <ul className="list-disc list-inside text-on-surface-variant space-y-1">
            <li><strong>Exame Externo:</strong> Descrição do estado do corpo, vestuário, pertences</li>
            <li><strong>Exame Interno:</strong> Achados da dissecação, peso dos órgãos, amostras colhidas</li>
            <li><strong>Causa da Morte:</strong> Classificação da causa (primária, secundária, imediata)</li>
            <li><strong>Relatório:</strong> Texto estruturado com as conclusões do exame</li>
            <li><strong>Aditamento:</strong> Informação adicional após a conclusão do relatório</li>
          </ul>
          <h4 className="font-bold text-on-surface mt-4">Tipos de Autópsia</h4>
          <ul className="list-disc list-inside text-on-surface-variant space-y-1">
            <li><strong>Médico-Legal:</strong> Determinada por autoridade judicial</li>
            <li><strong>Clínica:</strong> Solicitação hospitalar para esclarecimento de diagnóstico</li>
            <li><strong>Fetal:</strong> Exame de natimorto ou óbito fetal</li>
          </ul>
        </div>
      )

    case 'liberacao':
      return (
        <div className="space-y-4">
          <p className="text-on-surface-variant leading-relaxed">
            O módulo de Liberação gere o processo de saída dos corpos da morgue, incluindo
            a emissão de guias de saída e verificação de documentos.
          </p>
          <h4 className="font-bold text-on-surface mt-4">Emitir Guia de Saída</h4>
          <ol className="list-decimal list-inside text-on-surface-variant space-y-2">
            <li>Aceda a <strong>Liberação</strong> no menu lateral</li>
            <li>Clique em <strong>Emitir Guia</strong></li>
            <li>Seleccione o cadáver a liberar</li>
            <li>Registe os dados do responsable pela retirada (nome, documento, grau de parentesco)</li>
            <li>Verifique se toda a documentação está em ordem</li>
            <li>Clique em <strong>Emitir</strong> para gerar a guia de saída</li>
          </ol>
          <h4 className="font-bold text-on-surface mt-4">Documentação Necessária</h4>
          <ul className="list-disc list-inside text-on-surface-variant space-y-1">
            <li>Declaração de óbito (original)</li>
            <li>Documento de identificação do responsável</li>
            <li>Autorização judicial (se aplicável)</li>
            <li>Comprovativo de pagamento de taxas (se aplicável)</li>
          </ul>
        </div>
      )

    case 'identificacao':
      return (
        <div className="space-y-4">
          <p className="text-on-surface-variant leading-relaxed">
            O módulo de Identificação apoia o processo de reconhecimento de cadáveres não identificados.
          </p>
          <h4 className="font-bold text-on-surface mt-4">Métodos de Identificação</h4>
          <ul className="list-disc list-inside text-on-surface-variant space-y-1">
            <li><strong>Visual:</strong> Reconhecimento por familiares ou conhecidos</li>
            <li><strong>Documental:</strong> Através de documentos encontrados com o corpo</li>
            <li><strong>Datiloscópica:</strong> Comparação de impressões digitais</li>
            <li><strong>Genética:</strong> Análise de ADN (amostras enviadas a laboratório)</li>
            <li><strong>Odontológica:</strong> Comparação de registos dentários</li>
          </ul>
          <h4 className="font-bold text-on-surface mt-4">Como Registar uma Identificação</h4>
          <ol className="list-decimal list-inside text-on-surface-variant space-y-2">
            <li>Aceda a <strong>Identificação</strong> no menu lateral</li>
            <li>Seleccione o cadáver não identificado</li>
            <li>Escolha o método de identificação utilizado</li>
            <li>Registe os dados do identificador (familiar, perito, etc.)</li>
            <li>Anexe documentos comprovativos (fotos, relatórios)</li>
            <li>Confirme a identificação</li>
          </ol>
        </div>
      )

    case 'blocos':
      return (
        <div className="space-y-4">
          <p className="text-on-surface-variant leading-relaxed">
            Os Blocos de Processos permitem organizar a documentação digital de cada caso,
            funcionando como um processo electrónico.
          </p>
          <h4 className="font-bold text-on-surface mt-4">Criar um Bloco</h4>
          <ol className="list-decimal list-inside text-on-surface-variant space-y-2">
            <li>No menu lateral, clique em <strong>Blocos de Processos</strong></li>
            <li>Clique em <strong>Novo Bloco</strong></li>
            <li>Associe o bloco a um cadáver</li>
            <li>Adicione os documentos relevantes (relatórios, fotos, exames)</li>
            <li>Organize os documentos em categorias</li>
            <li>Clique em <strong>Salvar</strong></li>
          </ol>
          <h4 className="font-bold text-on-surface mt-4">Tipos de Documentos</h4>
          <ul className="list-disc list-inside text-on-surface-variant space-y-1">
            <li>Relatórios de autópsia</li>
            <li>Fotos do corpo e da cena</li>
            <li>Exames laboratoriais</li>
            <li>Documentos de identificação</li>
            <li>Guias de saída</li>
            <li>Correspondência oficial</li>
          </ul>
        </div>
      )

    case 'relatorios':
      return (
        <div className="space-y-4">
          <p className="text-on-surface-variant leading-relaxed">
            O módulo de Relatórios e Estatísticas permite visualizar métricas operacionais
            e exportar dados para análise externa.
          </p>
          <h4 className="font-bold text-on-surface mt-4">Relatórios Disponíveis</h4>
          <ul className="list-disc list-inside text-on-surface-variant space-y-1">
            <li><strong>Visão Geral:</strong> Resumo de todas as métricas do sistema</li>
            <li><strong>Ocupação:</strong> Taxa de ocupação por morgue e província</li>
            <li><strong>Causas de Óbito:</strong> Distribuição estatística das causas registadas</li>
            <li><strong>Exportar:</strong> Download de dados nos formatos CSV e JSON</li>
          </ul>
          <h4 className="font-bold text-on-surface mt-4">Como Exportar Dados</h4>
          <ol className="list-decimal list-inside text-on-surface-variant space-y-2">
            <li>Aceda a <strong>Relatórios e Estatísticas</strong></li>
            <li>Seleccione o separador <strong>Exportar Relatórios</strong></li>
            <li>Escolha o tipo de relatório desejado</li>
            <li>Clique em <strong>Download</strong> para exportar em CSV</li>
          </ol>
        </div>
      )

    case 'administracao':
      return (
        <div className="space-y-4">
          <p className="text-on-surface-variant leading-relaxed">
            O módulo de Administração permite a gestão de utilizadores, funções, configurações
            do sistema e consulta de logs de auditoria.
          </p>
          <h4 className="font-bold text-on-surface mt-4">Gestão de Utilizadores</h4>
          <p className="text-on-surface-variant leading-relaxed">
            Os administradores podem criar, editar, bloquear e definir perfis de acesso
            para todos os utilizadores do sistema.
          </p>
          <h4 className="font-bold text-on-surface mt-4">Configurações do Sistema</h4>
          <ul className="list-disc list-inside text-on-surface-variant space-y-1">
            <li><strong>Morgues:</strong> Cadastro e gestão das morgues</li>
            <li><strong>Províncias:</strong> Configuração das províncias e municípios</li>
            <li><strong>Roles:</strong> Definição de funções e permissões</li>
            <li><strong>Preferências:</strong> Aparência e comportamento do sistema</li>
          </ul>
          <h4 className="font-bold text-on-surface mt-4">Logs de Auditoria</h4>
          <p className="text-on-surface-variant leading-relaxed">
            Todas as acções realizadas no sistema são registadas nos logs de auditoria,
            permitindo rastrear quem fez o quê e quando. Consulte estes registos no
            separador <strong>Auditoria</strong>.
          </p>
        </div>
      )

    default:
      return null
  }
}

export function ManualPage() {
  const [secaoAtiva, setSecaoAtiva] = useState('introducao')
  const location = useLocation()
  const navigate = useNavigate()

  const handleSecaoClick = (id: string) => {
    setSecaoAtiva(id)
    navigate(`/manual#${id}`, { replace: true })
  }

  return (
    <div>
      <h1 className="text-on-surface text-4xl font-black leading-tight tracking-[-0.033em]">
        Manual do Sistema
      </h1>
      <p className="text-on-surface-variant text-sm mt-1 mb-6">
        Guia completo de utilização do SNGM-AO
      </p>

      <div className="flex gap-6 items-start">
        {/* Navegação lateral das secções */}
        <nav className="hidden lg:block w-64 shrink-0 self-start">
          <div className="sticky top-24 space-y-1 max-h-[calc(100vh-8rem)] overflow-y-auto">
            {SECOES.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleSecaoClick(sec.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm transition-all ${
                  secaoAtiva === sec.id
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                <Icon name={sec.icone} className="text-lg shrink-0" />
                <span className="truncate">{sec.titulo}</span>
              </button>
            ))}
          </div>
        </nav>

        {/* Conteúdo da secção */}
        <div className="flex-1 min-w-0">
          {/* Selector mobile */}
          <div className="lg:hidden mb-4">
            <select
              value={secaoAtiva}
              onChange={(e) => handleSecaoClick(e.target.value)}
              className="w-full border border-outline-variant rounded-lg px-3 py-2 bg-surface-container-lowest text-sm"
            >
              {SECOES.map((sec) => (
                <option key={sec.id} value={sec.id}>{sec.titulo}</option>
              ))}
            </select>
          </div>

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-on-surface-variant mb-4">
            <Icon name="menu_book" className="text-base" />
            <span>/</span>
            <span className="text-on-surface-variant font-medium">
              {SECOES.find((s) => s.id === secaoAtiva)?.titulo}
            </span>
          </div>

          {/* Título da secção */}
          <h2 className="text-2xl font-bold text-on-surface mb-6 flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Icon name={SECOES.find((s) => s.id === secaoAtiva)?.icone || 'info'} className="text-primary text-xl" />
            </span>
            {SECOES.find((s) => s.id === secaoAtiva)?.titulo}
          </h2>

          {/* Conteúdo num card */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6">
            <ConteudoSecao id={secaoAtiva} />
          </div>
        </div>
      </div>
    </div>
  )
}

