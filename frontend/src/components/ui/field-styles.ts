import { cn } from '@/lib/cn'

export interface FieldStyleOptions {
  invalid?: boolean
  className?: string
  /** Kelas tambahan khusus tipe kontrol, dimerge setelah style dasar. */
  extra?: string
}

export function fieldStyles({ invalid = false, className, extra }: FieldStyleOptions = {}) {
  return cn(
    'block w-full rounded-md border bg-white px-3.5 text-body text-ink transition-colors duration-fast placeholder:text-muted/70 disabled:cursor-not-allowed disabled:bg-surface disabled:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
    invalid ? 'border-danger' : 'border-field-border hover:border-brown',
    extra,
    className,
  )
}
