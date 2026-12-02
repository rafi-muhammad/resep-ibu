import {
  Apple,
  CakeSlice,
  CupSoda,
  Flame,
  Leaf,
  Soup,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import { Skeleton } from '@/components/ui'
import type { Category } from '@/lib/api/types'

export interface CategoryTileProps {
  category: Category
}

const categoryIcons: Record<string, LucideIcon> = {
  minuman: CupSoda,
  'makanan-penutup': CakeSlice,
  'makanan-berkuah': Soup,
  'makanan-pedas': Flame,
  'makanan-sehat': Leaf,
  'olahan-buah': Apple,
  lainnya: UtensilsCrossed,
}

export function CategoryTile({ category }: CategoryTileProps) {
  const Icon = categoryIcons[category.slug] ?? UtensilsCrossed

  return (
    <Link
      to={`/kategori/${category.slug}`}
      className="group flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-border bg-white p-4 text-center shadow-sm transition-[border-color,box-shadow,transform] duration-base hover:-translate-y-0.5 hover:border-action/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:hover:translate-y-0"
    >
      <span
        aria-hidden="true"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-action transition-colors group-hover:bg-surface-strong"
      >
        <Icon className="h-6 w-6" />
      </span>
      <h3 className="text-small font-bold text-brown transition-colors group-hover:text-action">
        {category.name}
      </h3>
      <span className="text-label text-muted">{category.recipeCount} resep</span>
    </Link>
  )
}

export function CategoryTileSkeleton() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-border bg-white p-4 shadow-sm">
      <Skeleton rounded="full" className="h-12 w-12" />
      <Skeleton width="65%" height={16} />
      <Skeleton width="45%" height={12} />
    </div>
  )
}
