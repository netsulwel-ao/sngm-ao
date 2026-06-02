interface PaginationProps {
  page: number
  limit: number
  total: number
  onPageChange: (p: number) => void
}

export function Pagination({ page, limit, total, onPageChange }: PaginationProps) {
  const totalPages = Math.ceil(total / limit)
  if (totalPages <= 1) return null
  return (
    <div className="flex items-center justify-between px-6 py-4 bg-surface-container-low border-t border-outline-variant">
      <span className="font-label-sm text-label-sm text-on-surface-variant">
        {Math.min((page - 1) * limit + 1, total)}&ndash;{Math.min(page * limit, total)} de {total}
      </span>
      <div className="flex gap-1">
        <button disabled={page <= 1} onClick={() => onPageChange(page - 1)}
          className="h-10 w-10 flex items-center justify-center rounded border border-outline-variant hover:bg-surface-container-high disabled:opacity-30 transition-colors">
          <span className="material-symbols-outlined text-sm">chevron_left</span>
        </button>
        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
          const start = Math.max(1, Math.min(page - 2, totalPages - 4))
          const p = start + i
          return (
            <button key={p} onClick={() => onPageChange(p)}
              className={`h-10 w-10 flex items-center justify-center rounded font-bold transition-colors ${
                p === page
                  ? 'bg-primary text-on-primary border border-primary'
                  : 'border border-outline-variant hover:bg-surface-container-high'
              }`}>
              {p}
            </button>
          )
        })}
        <button disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}
          className="h-10 w-10 flex items-center justify-center rounded border border-outline-variant hover:bg-surface-container-high disabled:opacity-30 transition-colors">
          <span className="material-symbols-outlined text-sm">chevron_right</span>
        </button>
      </div>
    </div>
  )
}
