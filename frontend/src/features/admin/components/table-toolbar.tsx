import { SearchField, Select, type SelectOption } from '@/components/ui'

export interface TableFilter {
  id: string
  label: string
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
}

export interface TableToolbarProps {
  query: string
  onQueryChange: (value: string) => void
  queryLabel: string
  queryPlaceholder: string
  filters: TableFilter[]
  resultLabel?: string
}

/** Pencarian, filter, dan jumlah hasil untuk tabel admin. */
export function TableToolbar({
  query,
  onQueryChange,
  queryLabel,
  queryPlaceholder,
  filters,
  resultLabel,
}: TableToolbarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-md border border-border bg-white p-3 shadow-sm lg:flex-row lg:items-end">
      <div className="min-w-0 flex-1">
        <SearchField
          value={query}
          onValueChange={onQueryChange}
          onSubmit={() => undefined}
          label={queryLabel}
          placeholder={queryPlaceholder}
        />
      </div>

      {filters.map((filter) => (
        <div key={filter.id} className="flex flex-col gap-1 lg:w-44">
          <label htmlFor={filter.id} className="text-label font-bold text-brown">
            {filter.label}
          </label>
          <Select
            id={filter.id}
            value={filter.value}
            onChange={(event) => filter.onChange(event.target.value)}
            options={filter.options}
          />
        </div>
      ))}

      {resultLabel ? (
        <p aria-live="polite" className="text-small text-muted lg:pb-2.5">
          {resultLabel}
        </p>
      ) : null}
    </div>
  )
}
