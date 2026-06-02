import { translateStatus, statusColor } from '../../utils/formatters'

interface StatusBadgeProps {
  status: string
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full font-label-md text-label-sm border ${statusColor(status)}`}>
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current" />
      {translateStatus(status)}
    </span>
  )
}
