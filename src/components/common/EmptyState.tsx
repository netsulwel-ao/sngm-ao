import { Icon } from './Icon'

interface EmptyStateProps {
  icon?: string
  title: string
  description?: string
}

export function EmptyState({ icon = 'inbox', title, description }: EmptyStateProps) {
  return (
    <div className="p-12 text-center">
      <Icon name={icon} className="mb-4 block text-6xl text-outline-variant" />
      <p className="font-headline-md text-headline-md text-on-surface-variant">{title}</p>
      {description && <p className="font-body-md text-body-md text-on-surface-variant/60 mt-1">{description}</p>}
    </div>
  )
}
