interface EmptyStateProps {
  icon?: string
  title: string
  description?: string
}

export function EmptyState({ icon = 'inbox', title, description }: EmptyStateProps) {
  return (
    <div className="p-12 text-center">
      <span className="material-symbols-outlined text-6xl text-outline-variant mb-4 block">{icon}</span>
      <p className="font-headline-md text-headline-md text-on-surface-variant">{title}</p>
      {description && <p className="font-body-md text-body-md text-on-surface-variant/60 mt-1">{description}</p>}
    </div>
  )
}
