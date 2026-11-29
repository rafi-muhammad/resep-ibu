import { SearchField, Select, type SelectOption } from '@/components/ui'

export interface TableToolbarProps {
  query: string
  onQueryChange: (value: string) => void
  queryLabel: string
  queryPlaceholder: string
  filterLabel: string
  filterValue: string
  filterOptions: SelectOption[]
  onFilterChange: (value: string) => void
  resultLabel?: string
}

/** Pencarian, filter status, dan jumlah hasil untuk tabel admin. */
export function TableToolbar({
  query,
  onQueryChange,
  queryLabel,
  queryPlaceholder,
  filterLabel,
  filterValue,
  filterOptions,
  onFilterChange,
  resultLabel,
}: TableToolbarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-md border border-border bg-white p-3 shadow-sm sm:flex-row sm:items-end">
      <div className="min-w-0 flex-1">
        <SearchField
          value={query}
          onValueChange={onQueryChange}
          onSubmit={() => undefined}
          label={queryLabel}
          placeholder={queryPlaceholder}
        />
      </div>

      <div className="flex flex-col gap-1 sm:w-48">
        <label htmlFor="admin-table-filter" className="text-label font-bold text-brown">
          {filterLabel}
        </label>
        <Select
          id="admin-table-filter"
          value={filterValue}
          onChange={(event) => onFilterChange(event.target.value)}
          options={filterOptions}
        />
      </div>

      {resultLabel ? (
        <p aria-live="polite" className="text-small text-muted sm:pb-2.5">
          {resultLabel}
        </p>
      ) : null}
    </div>
  )
}
