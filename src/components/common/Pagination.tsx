import { Icon } from './Icon'

interface PaginationProps {
  page: number
  limit: number
  total: number
  onPageChange: (p: number) => void
}

export function Pagination({ page, limit, total, onPageChange }: PaginationProps) {
  const totalPages = Math.ceil(total / limit)
  if (totalPages <= 1) return null
  const showingFrom = Math.min((page - 1) * limit + 1, total)
  const showingTo = Math.min(page * limit, total)
  return (
    <div className="flex items-center justify-between px-6 py-4 bg-surface-container-low border-t border-outline-variant">
      <p className="font-label-md text-label-md text-on-surface-variant">
        {showingFrom}–{showingTo} de {total}
      </p>
      <div className="flex gap-2">
        <button disabled={page <= 1} onClick={() => onPageChange(page - 1)}
          className="h-10 w-10 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high disabled:opacity-30 transition-all">
          <Icon name="chevron_left" />
        </button>
        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
          const start = Math.max(1, Math.min(page - 2, totalPages - 4))
          const p = start + i
          return (
            <button key={p} onClick={() => onPageChange(p)}
              className={`h-10 w-10 flex items-center justify-center rounded-lg font-label-md text-label-md font-bold transition-all ${p === page ? 'bg-primary text-on-primary shadow-sm' : 'border border-outline-variant text-on-surface-variant hover:bg-surface-container-high'}`}>
              {p}
            </button>
          )
        })}
        <button disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}
          className="h-10 w-10 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high disabled:opacity-30 transition-all">
          <Icon name="chevron_right" />
        </button>
      </div>
    </div>
  )
}
