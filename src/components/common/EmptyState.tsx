import { Icon } from './Icon'

interface EmptyStateProps {
  icon?: string
  title: string
  description?: string
}

export function EmptyState({ icon = 'inbox', title, description }: EmptyStateProps) {
  return (
    <div className="p-12 text-center">
      <Icon name={icon} className="text-6xl text-gray-300 dark:text-gray-600 mb-4" />
      <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">{title}</p>
      {description && <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">{description}</p>}
    </div>
  )
}
