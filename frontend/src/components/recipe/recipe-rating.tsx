import { Star } from 'lucide-react'

import { cn } from '@/lib/cn'

export interface RecipeRatingProps {
  rating: number
  ratingCount: number
  className?: string
  /** Sembunyikan jumlah penilaian, mis. pada kartu ringkas. */
  showCount?: boolean
}

/**
 * Rating demo read-only. Tidak ada input ulasan; nilai berasal dari fixture
 * dan akan dipetakan ke backend pada Phase 2.
 */
export function RecipeRating({
  rating,
  ratingCount,
  className,
  showCount = true,
}: RecipeRatingProps) {
  if (!ratingCount || rating <= 0) {
    return (
      <span className={cn('inline-flex items-center gap-1 text-small text-muted', className)}>
        <Star aria-hidden="true" className="h-4 w-4" />
        Belum ada rating
      </span>
    )
  }

  const value = rating.toFixed(1)

  return (
    <span
      role="img"
      aria-label={`Rating ${value} dari 5 berdasarkan ${ratingCount} penilaian`}
      className={cn('inline-flex items-center gap-1 text-small', className)}
    >
      <Star aria-hidden="true" className="h-4 w-4 fill-accent text-action" />
      <span className="font-bold text-brown">{value}</span>
      {showCount ? <span className="text-muted">({ratingCount})</span> : null}
    </span>
  )
}
