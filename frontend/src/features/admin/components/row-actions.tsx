import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

export interface RowActionsProps {
  children: ReactNode
  label?: string
  className?: string
}

/** Grup aksi baris tabel yang rata kanan dan membungkus di layar sempit. */
export function RowActions({ children, label = 'Aksi baris', className }: RowActionsProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('flex flex-wrap items-center justify-end gap-2', className)}
    >
      {children}
    </div>
  )
}
