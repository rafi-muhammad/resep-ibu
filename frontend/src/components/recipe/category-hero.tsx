import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Badge } from '@/components/ui'
import type { Category } from '@/lib/api/types'

export interface CategoryHeroProps {
  category: Category
}

/** Header kategori: foto, nama, deskripsi, jumlah resep, dan tautan indeks. */
export function CategoryHero({ category }: CategoryHeroProps) {
  return (
    <section
      aria-label={`Kategori ${category.name}`}
      className="overflow-hidden rounded-2xl border border-border bg-white shadow-md"
    >
      <div className="grid lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="flex flex-col justify-center gap-5 p-6 sm:p-10">
          <p className="eyebrow-chip">Kategori</p>
          <h1 className="text-h1 text-brown">{category.name}</h1>
          <p className="measure text-body text-muted">{category.description}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="accent">{category.recipeCount} resep</Badge>
            <Link
              to="/kategori"
              className="inline-flex items-center gap-1.5 text-small font-bold text-action hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              Semua kategori
            </Link>
          </div>
        </div>
        <div className="relative min-h-[240px] lg:min-h-[360px]">
          <img
            src={category.image}
            alt={`Foto kategori ${category.name}`}
            width={840}
            height={525}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-brown/20 via-transparent to-transparent"
          />
        </div>
      </div>
    </section>
  )
}
