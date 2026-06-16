interface FooterProps {
  minimal?: boolean
}

export function Footer({ minimal = false }: FooterProps) {
  if (minimal) {
    return (
      <footer className="w-full py-2 px-4 bg-surface-container-lowest border-t border-outline-variant/20">
        <div className="max-w-7xl mx-auto text-center">
          <p className="font-label-sm text-label-sm text-on-surface-variant">© 2026 SNGM-AO. República de Angola. Ministério da Saúde.</p>
        </div>
      </footer>
    )
  }

  return (
    <footer className="w-full py-6 sm:py-8 px-4 sm:px-container-padding-desktop bg-surface-container-lowest border-t border-outline-variant/20">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 pb-8 border-b border-outline-variant/10">
          {/* Developer Info */}
          <div className="text-center md:text-left">
            <p className="font-label-md text-label-md text-on-surface-variant mb-1">Desenvolvido por</p>
            <p className="font-headline-md text-body-md text-primary font-bold">Netsulwel Technologies</p>
          </div>

          {/* Quick Links */}
          <div className="text-center">
            <p className="font-label-md text-label-md text-on-surface-variant mb-3">Informações</p>
            <div className="flex flex-col gap-2 sm:flex-row sm:gap-4 justify-center">
              <button onClick={(e) => e.preventDefault()} className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors">
                Termos de Utilização
              </button>
              <span className="hidden sm:inline text-outline-variant">/</span>
              <button onClick={(e) => e.preventDefault()} className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors">
                Política de Privacidade
              </button>
              <span className="hidden sm:inline text-outline-variant">/</span>
              <button onClick={(e) => e.preventDefault()} className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors">
                Conformidade Legal
              </button>
            </div>
          </div>

          {/* Copyright */}
          <div className="text-center md:text-right">
            <p className="font-label-md text-label-md text-on-surface-variant mb-1">© 2026 SNGM-AO</p>
            <p className="font-label-sm text-label-sm text-on-surface-variant/60">Ministério da Saúde - República de Angola</p>
          </div>
        </div>

        {/* Bottom Info */}
        <div className="text-center">
          <p className="font-label-sm text-label-sm text-on-surface-variant">Sistema Nacional de Gestão de Morgues de Angola</p>
          <p className="font-label-sm text-label-sm text-on-surface-variant/50 mt-1">Todos os direitos reservados ao Ministério da Saúde</p>
        </div>
      </div>
    </footer>
  )
}
