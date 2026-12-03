import { ArrowRight, Bookmark, BookmarkCheck, Clock, Users } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { Badge, Card, IconButton, useToast } from '@/components/ui'
import { buildLoginPath, useAuth } from '@/features/auth'
import { useSavedRecipes } from '@/features/recipes/use-saved-recipes'
import type { Category, Recipe } from '@/lib/api/types'
import { cn } from '@/lib/cn'

import { RecipeRating } from './recipe-rating'

export interface RecipeCardProps {
  recipe: Recipe
  category?: Category
  /** `compact` dipakai rail ringkas; tanpa ringkasan dan footer. */
  variant?: 'default' | 'compact'
  /** Tampilkan tombol simpan di atas foto. Dimatikan pada pratinjau admin. */
  showSave?: boolean
  className?: string
}

const difficultyLabels: Record<Recipe['difficulty'], string> = {
  mudah: 'Mudah',
  sedang: 'Sedang',
  sulit: 'Sulit',
}

const difficultyTones: Record<Recipe['difficulty'], string> = {
  mudah: 'text-success',
  sedang: 'text-action',
  sulit: 'text-danger',
}

export function RecipeCard({
  recipe,
  category,
  variant = 'default',
  showSave = true,
  className,
}: RecipeCardProps) {
  const totalMinutes = recipe.prepMinutes + recipe.cookMinutes
  const compact = variant === 'compact'
  const { user, status } = useAuth()
  const savedRecipes = useSavedRecipes()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const saved = savedRecipes.isSaved(recipe.id)
  const busy = savedRecipes.isBusy(recipe.id)
  const detailPath = `/resep/${recipe.slug}`

  async function handleSave() {
    if (status === 'loading') return

    if (!user) {
      toast({
        title: 'Masuk untuk menyimpan resep',
        description: 'Kamu akan kembali ke halaman ini setelah masuk.',
        tone: 'info',
      })
      navigate(buildLoginPath(location.pathname, location.search))
      return
    }

    try {
      const next = await savedRecipes.toggle(recipe.id)
      if (next === null) return

      toast({
        title: next ? 'Resep disimpan.' : 'Resep dihapus dari simpanan.',
        tone: 'success',
      })
    } catch {
      toast({
        title: 'Resep gagal disimpan',
        description: 'Coba lagi sebentar.',
        tone: 'danger',
      })
    }
  }

  return (
    <Card
      as="article"
      padding="none"
      interactive
      className={cn(
        'group flex h-full flex-col overflow-hidden transition-shadow duration-base hover:shadow-lg',
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-surface">
        <Link
          to={detailPath}
          tabIndex={-1}
          aria-hidden="true"
          className="block h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <img
            src={recipe.image}
            alt={`Foto hidangan untuk resep ${recipe.title}`}
            width={1200}
            height={900}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
          />
        </Link>

        <Badge tone="accent" size="md" className="absolute bottom-3 left-3">
          {category?.name ?? 'Resep'}
        </Badge>

        {showSave ? (
          <IconButton
            label={saved ? `Hapus ${recipe.title} dari simpanan` : `Simpan resep ${recipe.title}`}
            aria-pressed={saved}
            onClick={() => void handleSave()}
            disabled={busy || status === 'loading'}
            icon={
              saved ? (
                <BookmarkCheck aria-hidden="true" className="h-5 w-5 text-action" />
              ) : (
                <Bookmark aria-hidden="true" className="h-5 w-5" />
              )
            }
            className="absolute top-3 right-3 bg-white/95 text-brown shadow-sm backdrop-blur hover:bg-white hover:text-action"
          />
        ) : null}
      </div>

      <div className={cn('flex flex-1 flex-col gap-3', compact ? 'p-4' : 'p-5')}>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-small text-muted">
          <span className="inline-flex items-center gap-1">
            <Clock aria-hidden="true" className="h-4 w-4" />
            {totalMinutes > 0 ? `${totalMinutes} menit` : 'Tanpa masak'}
          </span>
          <span aria-hidden="true">•</span>
          <span className="inline-flex items-center gap-1">
            <Users aria-hidden="true" className="h-4 w-4" />
            {recipe.servings} porsi
          </span>
          <span aria-hidden="true">•</span>
          <RecipeRating
            rating={recipe.rating}
            ratingCount={recipe.ratingCount}
            showCount={!compact}
          />
        </div>

        <h3 className={cn('text-brown', compact ? 'text-base font-bold' : 'text-lg font-bold')}>
          <Link
            to={detailPath}
            className="line-clamp-2 rounded-sm transition-colors hover:text-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {recipe.title}
          </Link>
        </h3>

        {compact ? null : (
          <>
            <p className="line-clamp-2 text-small text-muted">{recipe.excerpt}</p>
            <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
              <span className="text-small font-semibold text-muted">
                Tingkat:{' '}
                <strong className={cn('font-bold', difficultyTones[recipe.difficulty])}>
                  {difficultyLabels[recipe.difficulty]}
                </strong>
              </span>
              <Link
                to={detailPath}
                className="inline-flex items-center gap-1 text-small font-bold text-action transition-transform hover:underline group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
              >
                Lihat resep
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </>
        )}
      </div>
    </Card>
  )
}
