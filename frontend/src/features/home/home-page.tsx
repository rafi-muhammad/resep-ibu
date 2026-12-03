import { UtensilsCrossed } from 'lucide-react'

import { CategoryTile, CategoryTileSkeleton, RecipeGrid } from '@/components/recipe'
import { EmptyState, ErrorState, LinkButton, SectionHeader } from '@/components/ui'
import { useCategories } from '@/features/categories/use-categories'
import type { RecipeListParams } from '@/features/recipes'
import { useRecipeList } from '@/features/recipes'

import { HomeHero } from './home-hero'

const POPULAR_PARAMS: RecipeListParams = { q: '', category: '', sort: 'populer', page: 1 }
const LATEST_PARAMS: RecipeListParams = { q: '', category: '', sort: 'terbaru', page: 1 }
const RATING_PARAMS: RecipeListParams = { q: '', category: '', sort: 'populer', page: 1 }

export function HomePage() {
  const popular = useRecipeList(POPULAR_PARAMS, 4)
  const latest = useRecipeList(LATEST_PARAMS, 6)
  const ratings = useRecipeList(RATING_PARAMS, 100)
  const categories = useCategories()

  const featured = popular.data?.items[0] ?? null
  const featuredCategory = featured
    ? categories.categories.find((category) => category.id === featured.categoryId)
    : undefined

  const recipeTotal = latest.error ? undefined : latest.data?.total
  const categoryTotal = categories.error ? undefined : categories.categories.length

  const ratingSummary = (ratings.data?.items ?? []).reduce(
    (summary, recipe) => {
      if (recipe.ratingCount > 0 && recipe.rating > 0) {
        summary.total += recipe.rating * recipe.ratingCount
        summary.count += recipe.ratingCount
      }
      return summary
    },
    { total: 0, count: 0 },
  )
  const ratingAverage =
    ratingSummary.count > 0 ? ratingSummary.total / ratingSummary.count : undefined

  return (
    <div className="flex flex-col gap-14 sm:gap-16 lg:gap-20">
      <HomeHero
        featured={featured}
        featuredCategory={featuredCategory}
        featuredLoading={popular.loading}
        recipeTotal={recipeTotal}
        categoryTotal={categoryTotal}
        ratingAverage={ratingAverage}
        quickCategories={categories.categories.slice(0, 4)}
        statsLoading={latest.loading || categories.loading || ratings.loading}
      />

      <section aria-label="Resep populer" className="flex flex-col gap-6">
        <SectionHeader
          eyebrow="Paling Diminati"
          title="Sedang populer di dapur ibu"
          description="Resep favorit keluarga yang paling banyak dimasak minggu ini."
          action={
            <LinkButton to="/resep/populer" variant="ghost" size="sm" className="text-action">
              Lihat semua populer
            </LinkButton>
          }
        />

        {popular.error ? (
          <ErrorState
            title="Resep populer gagal dimuat"
            description="Bagian ini belum bisa ditampilkan. Coba lagi sebentar."
            onRetry={popular.retry}
          />
        ) : !popular.loading && (popular.data?.items.length ?? 0) === 0 ? (
          <EmptyState
            icon={<UtensilsCrossed className="h-6 w-6" />}
            title="Belum ada resep populer"
            description="Saat ini belum ada resep aktif untuk ditampilkan."
          />
        ) : (
          <RecipeGrid
            recipes={popular.data?.items ?? []}
            categories={categories.categories}
            loading={popular.loading}
            skeletonCount={4}
            className="sm:grid-cols-2 lg:grid-cols-4"
          />
        )}
      </section>

      <section aria-label="Kategori" className="flex flex-col gap-6">
        <SectionHeader
          eyebrow="Pilihan Kategori"
          title="Jelajahi kategori masakan"
          description="Pilih inspirasi menu berdasarkan kategori hidangan favorit Anda."
          action={
            <LinkButton to="/kategori" variant="ghost" size="sm" className="text-action">
              Semua kategori
            </LinkButton>
          }
        />

        {categories.error ? (
          <ErrorState
            title="Kategori gagal dimuat"
            description="Bagian ini belum bisa ditampilkan. Coba lagi sebentar."
            onRetry={categories.retry}
          />
        ) : categories.loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
            {Array.from({ length: 7 }, (_, index) => (
              <CategoryTileSkeleton key={`category-skeleton-${index}`} />
            ))}
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
            {categories.categories.map((category) => (
              <li key={category.id} className="h-full">
                <CategoryTile category={category} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Resep terbaru" className="flex flex-col gap-6">
        <SectionHeader
          eyebrow="Segar Dari Kompor"
          title="Resep baru ditambahkan"
          description="Kreasi hidangan rumahan segar yang baru saja dibagikan."
          action={
            <LinkButton to="/resep" variant="ghost" size="sm" className="text-action">
              Lihat semua katalog
            </LinkButton>
          }
        />

        {latest.error ? (
          <ErrorState
            title="Resep terbaru gagal dimuat"
            description="Bagian ini belum bisa ditampilkan. Coba lagi sebentar."
            onRetry={latest.retry}
          />
        ) : !latest.loading && (latest.data?.items.length ?? 0) === 0 ? (
          <EmptyState
            icon={<UtensilsCrossed className="h-6 w-6" />}
            title="Belum ada resep terbaru"
            description="Saat ini belum ada resep aktif untuk ditampilkan."
          />
        ) : (
          <RecipeGrid
            recipes={latest.data?.items ?? []}
            categories={categories.categories}
            loading={latest.loading}
            skeletonCount={6}
          />
        )}
      </section>

      <section
        aria-label="Bagikan resep"
        className="relative overflow-hidden rounded-xl bg-brown px-6 py-10 shadow-lg sm:px-10 sm:py-12"
      >
        <div
          aria-hidden="true"
          className="absolute -top-16 -right-16 h-64 w-64 rounded-full bg-ink-inverse/5"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-20 right-32 h-80 w-80 rounded-full bg-black/10"
        />
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex max-w-xl flex-col gap-2">
            <h2 className="text-h2 text-ink-inverse">Punya resep andalan keluarga?</h2>
            <p className="text-body text-ink-inverse/85">
              Bagikan masakan yang paling sering kamu buat, lengkap dengan cerita dan tipsnya.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <LinkButton
              to="/bagikan"
              variant="primary"
              className="bg-bg text-brown hover:bg-surface"
            >
              Bagikan resep sekarang
            </LinkButton>
            <LinkButton
              to="/kontak"
              variant="secondary"
              className="border-ink-inverse/40 bg-transparent text-ink-inverse hover:bg-ink-inverse/10"
            >
              Tanya lewat kontak
            </LinkButton>
          </div>
        </div>
      </section>
    </div>
  )
}
