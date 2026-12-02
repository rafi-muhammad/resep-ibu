import { cn } from '@/lib/cn'

export interface BrandLogoProps {
  className?: string
  /** Membalik wordmark gelap menjadi putih untuk permukaan gelap. */
  onDark?: boolean
}

/** Wordmark Resep Ibu. Satu aset dipakai di header, footer, auth, dan admin. */
export function BrandLogo({ className, onDark = false }: BrandLogoProps) {
  return (
    <img
      src="/media/brand/logo.png"
      alt="Resep Ibu"
      width={310}
      height={80}
      className={cn('h-8 w-auto object-contain md:h-9', onDark && 'brightness-0 invert', className)}
    />
  )
}
