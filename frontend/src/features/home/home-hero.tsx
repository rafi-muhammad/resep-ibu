import { ArrowRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

import { Badge, SearchField } from '@/components/ui'
import type { Category, Recipe } from '@/lib/api/types'
import { cn } from '@/lib/cn'

export interface HomeHeroProps {
  featured: Recipe | null
  featuredCategory?: Category
  featuredLoading: boolean
  recipeTotal?: number
  categoryTotal?: number
  ratingAverage?: number
  quickCategories: Category[]
  statsLoading: boolean
}

function StatValue({ value, loading }: { value?: number | string; loading: boolean }) {
  if (loading) {
    return (
      <>
        <span
          aria-hidden="true"
          className="inline-block h-8 w-12 animate-pulse rounded-sm bg-surface-strong"
        />
        <span className="sr-only">Memuat angka</span>
      </>
    )
  }

  return <>{value ?? '—'}</>
}

export function HomeHero({
  featured,
  featuredCategory,
  featuredLoading,
  recipeTotal,
  categoryTotal,
  ratingAverage,
  quickCategories,
  statsLoading,
}: HomeHeroProps) {
  const navigate = useNavigate()

  return (
    <section
      aria-label="Sambutan"
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-md"
    >
      <div className="grid lg:grid-cols-2">
        <div className="relative z-10 flex flex-col justify-between gap-8 p-6 sm:p-10 lg:p-14">
          <div className="flex flex-col gap-5">
            <p className="eyebrow-chip">Resep Rumahan</p>

            <h1 className="max-w-xl text-display text-brown">
              Resep rumahan, dari dapur kami ke dapur kamu
            </h1>

            <p className="measure text-lg text-muted">
              Masakan sehari-hari yang mudah diikuti, lengkap dengan bahan dan langkah memasak untuk
              keluarga tercinta.
            </p>

            <div className="flex w-full max-w-xl flex-col gap-3">
              <SearchField
                id="home-search"
                variant="hero"
                label="Cari resep dari beranda"
                placeholder="Cari resep, bahan, atau ide masakan…"
                buttonLabel="Cari resep"
                onSubmit={(value) =>
                  navigate(value ? `/resep?q=${encodeURIComponent(value)}` : '/resep')
                }
              />

              {quickCategories.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2 text-label text-muted">
                  <span className="font-bold">Sering dicari:</span>
                  {quickCategories.map((category) => (
                    <Link
                      key={category.id}
                      to={`/resep?category=${encodeURIComponent(category.slug)}`}
                      className="rounded-full bg-surface-strong px-3 py-1 font-semibold text-brown transition-colors hover:bg-accent/25 hover:text-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <dl
            aria-busy={statsLoading || undefined}
            className="grid max-w-md grid-cols-3 gap-4 border-t border-border pt-6"
          >
            <div className="flex flex-col-reverse gap-1">
              <dt className="text-label font-medium text-muted">Resep aktif</dt>
              <dd className="text-h2 leading-none text-brown">
                <StatValue value={recipeTotal} loading={statsLoading} />
              </dd>
            </div>
            <div className="flex flex-col-reverse gap-1">
              <dt className="text-label font-medium text-muted">Kategori</dt>
              <dd className="text-h2 leading-none text-brown">
                <StatValue value={categoryTotal} loading={statsLoading} />
              </dd>
            </div>
            <div className="flex flex-col-reverse gap-1">
              <dt className="text-label font-medium text-muted">Rata-rata rating</dt>
              <dd className="flex items-center gap-1 text-h2 leading-none text-action">
                <StatValue
                  value={ratingAverage ? ratingAverage.toFixed(1) : undefined}
                  loading={statsLoading}
                />
                <span aria-hidden="true" className="text-xl text-accent">
                  ★
                </span>
              </dd>
            </div>
          </dl>
        </div>

        <div className="relative flex min-h-[340px] items-end overflow-hidden sm:min-h-[420px] lg:min-h-[580px]">
          {featured ? (
            <>
              <img
                src={featured.image}
                alt={`Foto hidangan untuk resep ${featured.title}`}
                width={1200}
                height={900}
                loading="eager"
                fetchPriority="high"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-brown/60 via-transparent to-transparent"
              />

              <Link
                to={`/resep/${featured.slug}`}
                className={cn(
                  'group relative z-10 m-4 flex w-[calc(100%-2rem)] items-center justify-between gap-4 rounded-lg border border-border bg-white p-4 shadow-lg sm:m-6 sm:w-[calc(100%-3rem)] sm:p-5 md:m-8 md:w-[calc(100%-4rem)]',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                )}
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <Badge tone="accent">{featuredCategory?.name ?? 'Pilihan dapur'}</Badge>
                  <p className="truncate text-lg font-bold text-brown transition-colors group-hover:text-action">
                    {featured.title}
                  </p>
                  <p className="text-small text-muted">Lihat resep pilihan &amp; tips memasaknya</p>
                </div>
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-bg text-action transition-colors group-hover:bg-action group-hover:text-ink-inverse"
                >
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0" />
                </span>
              </Link>
            </>
          ) : (
            <div
              aria-hidden="true"
              className={cn(
                'flex h-full min-h-[340px] w-full items-center justify-center bg-surface-strong sm:min-h-[420px] lg:min-h-[580px]',
                featuredLoading && 'animate-pulse',
              )}
            >
              <span className="text-display text-accent/70">RI</span>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
