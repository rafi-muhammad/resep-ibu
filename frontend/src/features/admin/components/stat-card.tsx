import type { LucideIcon } from 'lucide-react'

import { cn } from '@/lib/cn'

export interface StatCardProps {
  label: string
  value: number | string
  hint?: string
  icon: LucideIcon
  className?: string
}

/** Kartu angka ringkasan admin; seluruh nilai berasal dari store. */
export function StatCard({ label, value, hint, icon: Icon, className }: StatCardProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-lg border border-border bg-white p-5 shadow-sm',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-small font-bold text-muted">{label}</p>
        <span
          aria-hidden="true"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface text-brown"
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="text-h1 leading-none font-extrabold text-brown">{value}</p>
      {hint ? <p className="text-small text-muted">{hint}</p> : null}
    </div>
  )
}
