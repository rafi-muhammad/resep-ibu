import { ChevronLeft, ChevronRight } from 'lucide-react'

import { cn } from '@/lib/cn'

import { getPageItems } from './pagination-utils'

export interface PaginationProps {
  page: number
  totalPages: number
  onChange: (page: number) => void
  className?: string
}

export function Pagination({ page, totalPages, onChange, className }: PaginationProps) {
  if (totalPages <= 1) return null

  const items = getPageItems(page, totalPages)
  const navButton =
    'inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-white px-4 text-small font-bold text-brown shadow-sm transition-colors hover:border-action hover:text-action disabled:cursor-not-allowed disabled:opacity-50'

  return (
    <nav
      aria-label="Navigasi halaman"
      className={cn('flex flex-col items-center gap-4 border-t border-border pt-6', className)}
    >
      <p className="sr-only" aria-live="polite">
        Halaman {page} dari {totalPages}
      </p>
      <ul className="flex flex-wrap items-center justify-center gap-2">
        <li>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onChange(page - 1)}
            className={navButton}
          >
            <ChevronLeft aria-hidden="true" className="h-4 w-4" />
            <span className="hidden sm:inline">Sebelumnya</span>
          </button>
        </li>

        {items.map((item) =>
          typeof item === 'number' ? (
            <li key={item}>
              <button
                type="button"
                aria-label={`Halaman ${item}`}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => {
                  if (item !== page) onChange(item)
                }}
                className={cn(
                  'inline-flex h-11 w-11 items-center justify-center rounded-lg text-small font-bold transition-colors',
                  item === page
                    ? 'bg-action text-ink-inverse'
                    : 'border border-border bg-white text-brown shadow-sm hover:border-action hover:text-action',
                )}
              >
                {item}
              </button>
            </li>
          ) : (
            <li
              key={item}
              aria-hidden="true"
              className="inline-flex h-11 w-8 items-center justify-center text-muted"
            >
              …
            </li>
          ),
        )}

        <li>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onChange(page + 1)}
            className={navButton}
          >
            <span className="hidden sm:inline">Selanjutnya</span>
            <ChevronRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </li>
      </ul>
    </nav>
  )
}
