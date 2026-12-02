import { Search } from 'lucide-react'
import { useState, type FormEvent, type InputHTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

import { Button } from './button'

export type SearchFieldVariant = 'default' | 'header' | 'hero'

export interface SearchFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'onSubmit' | 'value' | 'defaultValue'
> {
  /** Nilai terkontrol. Bila diisi, komponen berada dalam mode controlled. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSubmit: (value: string) => void
  label?: string
  placeholder?: string
  buttonLabel?: string
  invalid?: boolean
  /**
   * `header` = search pill ringkas tanpa tombol, `hero` = panel besar dengan
   * tombol berlabel, `default` = container dengan input dan tombol berjarak.
   */
  variant?: SearchFieldVariant
}

const inputBase =
  'min-h-11 w-full text-ink transition-colors duration-fast placeholder:text-muted/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'

const variantStyles: Record<SearchFieldVariant, string> = {
  default:
    'min-h-9 rounded-lg border-0 bg-transparent pl-9 pr-2 text-small focus-visible:outline-none',
  header:
    'rounded-full border border-border bg-white pl-9 pr-4 text-small hover:border-action/40 focus:border-action',
  hero: 'border-0 bg-transparent px-2 py-2.5 text-body sm:text-lg',
}

export function SearchField({
  value,
  defaultValue = '',
  onValueChange,
  onSubmit,
  label = 'Cari resep',
  placeholder = 'Cari resep…',
  buttonLabel = 'Cari',
  invalid = false,
  variant = 'default',
  className,
  id,
  ...rest
}: SearchFieldProps) {
  const [internalValue, setInternalValue] = useState(defaultValue)
  const inputId = id ?? 'search-field'
  const currentValue = value ?? internalValue
  const isHero = variant === 'hero'
  const isHeader = variant === 'header'
  const isDefault = variant === 'default'

  function handleChange(next: string) {
    if (value === undefined) setInternalValue(next)
    onValueChange?.(next)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit(currentValue.trim())
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        'w-full',
        isHero &&
          'relative flex items-center gap-1 rounded-2xl border-2 border-border bg-white p-2 shadow-sm transition-colors duration-fast focus-within:border-action hover:border-action/40',
        isDefault &&
          cn(
            'relative flex items-center gap-1.5 rounded-xl border bg-surface p-1.5 transition-colors duration-fast focus-within:border-action focus-within:bg-white',
            invalid ? 'border-danger' : 'border-border',
          ),
        isHeader && 'relative flex items-center',
        className,
      )}
    >
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>

      {isHero ? (
        <span aria-hidden="true" className="flex items-center pl-2 text-action sm:pl-3">
          <Search className="h-5 w-5" />
        </span>
      ) : (
        <Search
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted',
            isHeader ? 'left-3 h-4 w-4' : 'left-3.5 h-5 w-5',
          )}
        />
      )}

      <input
        {...rest}
        id={inputId}
        type={isHeader ? 'text' : 'search'}
        value={currentValue}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        onChange={(event) => handleChange(event.target.value)}
        className={cn(
          inputBase,
          variantStyles[variant],
          isHero && 'focus-visible:outline-none',
          isDefault && 'focus-visible:outline-none',
          isHeader && invalid && 'border-danger',
        )}
      />

      {isHeader ? null : isHero ? (
        <Button
          type="submit"
          size="sm"
          aria-label={buttonLabel}
          className="shrink-0 rounded-xl px-4 text-small sm:px-6"
          leadingIcon={<Search aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />}
        >
          <span className="tracking-wide">Cari</span>
        </Button>
      ) : (
        <Button
          type="submit"
          size="sm"
          aria-label={buttonLabel}
          className="h-9 shrink-0 rounded-full px-4 text-label"
          leadingIcon={<Search aria-hidden="true" className="h-3.5 w-3.5" />}
        >
          Cari
        </Button>
      )}
    </form>
  )
}
