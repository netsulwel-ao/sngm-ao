interface ConnectionErrorProps {
  message?: string
  onRetry?: () => void
}

export function ConnectionError({ message, onRetry }: ConnectionErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <span className="material-symbols-outlined text-6xl text-error">cloud_off</span>
      <h2 className="font-headline-md text-headline-md text-primary">Erro de Ligação</h2>
      <p className="font-body-md text-body-md text-on-surface-variant text-center max-w-md">
        {message || 'Não foi possível estabelecer ligação ao servidor. Verifique se a API está a funcionar corretamente.'}
      </p>
      {onRetry && (
        <button onClick={onRetry} className="flex items-center gap-2 px-6 py-3 bg-primary text-on-primary rounded-lg hover:bg-primary/90 transition-all font-label-md text-label-md shadow-md">
          <span className="material-symbols-outlined text-lg">refresh</span>
          Tentar novamente
        </button>
      )}
    </div>
  )
}
