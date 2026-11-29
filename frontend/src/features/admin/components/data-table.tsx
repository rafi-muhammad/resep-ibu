import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

export interface DataTableColumn<T> {
  key: string
  header: ReactNode
  cell: (row: T) => ReactNode
  /** Kelas tambahan untuk sel tabel. */
  className?: string
  /** Sembunyikan kolom ini pada kartu mobile. */
  hideOnCard?: boolean
}

export interface DataTableProps<T> {
  rows: T[]
  columns: DataTableColumn<T>[]
  getRowKey: (row: T) => string
  caption: string
  empty?: ReactNode
  className?: string
}

/**
 * Tabel data admin yang berubah menjadi daftar kartu di layar kecil.
 * Kolom pertama dipakai sebagai judul kartu, sisanya menjadi pasangan label–nilai.
 */
export function DataTable<T>({
  rows,
  columns,
  getRowKey,
  caption,
  empty,
  className,
}: DataTableProps<T>) {
  if (rows.length === 0) {
    return <>{empty}</>
  }

  const [primary, ...rest] = columns

  return (
    <div className={className}>
      <div className="hidden overflow-x-auto rounded-md border border-border bg-white shadow-sm md:block">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-border bg-surface/60">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    'px-4 py-3 text-label font-extrabold tracking-wide text-brown uppercase',
                    column.className,
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={getRowKey(row)} className="border-b border-border last:border-b-0">
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn('px-4 py-3 align-middle text-small text-ink', column.className)}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="flex flex-col gap-3 md:hidden">
        {rows.map((row) => (
          <li
            key={getRowKey(row)}
            className="flex flex-col gap-3 rounded-md border border-border bg-white p-4 shadow-sm"
          >
            {primary ? <div className="min-w-0">{primary.cell(row)}</div> : null}
            {rest.length > 0 ? (
              <dl className="flex flex-col gap-2">
                {rest
                  .filter((column) => !column.hideOnCard)
                  .map((column) => (
                    <div
                      key={column.key}
                      className="flex flex-wrap items-center justify-between gap-2"
                    >
                      <dt className="text-label font-bold text-muted">{column.header}</dt>
                      <dd className="text-small text-ink">{column.cell(row)}</dd>
                    </div>
                  ))}
              </dl>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  )
}
