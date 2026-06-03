import type { ReactNode } from 'react'

export interface Column<T> {
  key: string
  header: string | ReactNode
  render?: (item: T) => ReactNode
  className?: string
}

interface TableProps<T> {
  columns: Column<T>[]
  data: T[]
  keyExtractor: (item: T) => string
}

export function Table<T>({ columns, data, keyExtractor }: TableProps<T>) {
  if (data.length === 0) return null
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-surface-container-high border-b border-outline-variant">
            {columns.map((col, colIndex) => (
              <th key={`${col.key}-${colIndex}`} className={`px-6 py-4 font-label-md text-label-sm text-on-surface-variant uppercase tracking-wider ${col.className || ''}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant/30">
          {data.map((item) => (
            <tr key={keyExtractor(item)} className="hover:bg-surface-container-lowest transition-colors">
              {columns.map((col, colIndex) => (
                <td key={`${col.key}-${colIndex}`} className={`px-6 py-4 font-body-md text-body-md ${col.className || ''}`}>
                  {col.render ? col.render(item) : (item as any)[col.key] ?? '-'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
