import { Icon } from './Icon'

interface ConnectionErrorProps {
  message?: string
  onRetry?: () => void
}

export function ConnectionError({ message, onRetry }: ConnectionErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <Icon name="cloud_off" className="text-6xl text-red-400" />
      <h2 className="text-xl font-bold text-gray-900 dark:text-white">Erro de Ligação</h2>
      <p className="text-gray-500 dark:text-gray-400 text-center max-w-md">
        {message || 'Não foi possível estabelecer ligação ao servidor. Verifique se a API está a funcionar corretamente.'}
      </p>
      {onRetry && (
        <button onClick={onRetry} className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
          <Icon name="refresh" className="text-lg" />
          Tentar novamente
        </button>
      )}
    </div>
  )
}
