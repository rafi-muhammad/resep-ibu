import { Star, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useLocation } from 'react-router-dom'

import { LinkButton, Spinner, useToast } from '@/components/ui'
import { buildLoginPath, useAuth } from '@/features/auth'
import { repositories } from '@/lib/api'
import type { Recipe } from '@/lib/api/types'
import { cn } from '@/lib/cn'

export interface RecipeRatingInputProps {
  recipe: Recipe
  onUpdate: (recipe: Recipe) => void
}

const scores = [1, 2, 3, 4, 5] as const

const scoreLabels: Record<(typeof scores)[number], string> = {
  1: 'Sangat kurang',
  2: 'Kurang',
  3: 'Cukup',
  4: 'Enak',
  5: 'Sangat enak',
}

/** Input rating 1–5 bintang untuk pengguna aktif; tamu diarahkan masuk. */
export function RecipeRatingInput({ recipe, onUpdate }: RecipeRatingInputProps) {
  const { user, status } = useAuth()
  const { toast } = useToast()
  const location = useLocation()
  const [busy, setBusy] = useState(false)
  const [hovered, setHovered] = useState<number | null>(null)

  if (status === 'loading') {
    return (
      <div role="status" className="flex items-center gap-2 text-small text-muted">
        <Spinner className="h-4 w-4" />
        Memuat status penilaian
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex flex-col gap-2 rounded-lg border border-border bg-white p-4">
        <p className="text-small text-muted">Masuk untuk memberi penilaian pada resep ini.</p>
        <div>
          <LinkButton to={buildLoginPath(location.pathname)} variant="secondary" size="sm">
            Masuk untuk menilai
          </LinkButton>
        </div>
      </div>
    )
  }

  if (recipe.authorId === user.id) {
    return (
      <p className="rounded-lg border border-border bg-white p-4 text-small text-muted">
        Ini resep milikmu, jadi kamu tidak dapat menilainya sendiri.
      </p>
    )
  }

  async function submit(score: number) {
    if (busy) return
    setBusy(true)

    try {
      const updated = await repositories.recipes.rate(recipe.slug, score)
      onUpdate(updated)
      toast({
        title: 'Penilaian tersimpan.',
        description: `Kamu memberi ${score} bintang untuk resep ini.`,
        tone: 'success',
      })
    } catch (cause) {
      toast({
        title: 'Penilaian gagal disimpan',
        description: cause instanceof Error ? cause.message : 'Coba lagi sebentar.',
        tone: 'danger',
      })
    } finally {
      setBusy(false)
    }
  }

  async function removeRating() {
    if (busy) return
    setBusy(true)

    try {
      const updated = await repositories.recipes.removeRating(recipe.slug)
      onUpdate(updated)
      toast({ title: 'Penilaian dihapus.', tone: 'success' })
    } catch (cause) {
      toast({
        title: 'Penilaian gagal dihapus',
        description: cause instanceof Error ? cause.message : 'Coba lagi sebentar.',
        tone: 'danger',
      })
    } finally {
      setBusy(false)
    }
  }

  const active = hovered ?? recipe.viewerRating ?? 0

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-white p-4">
      <fieldset disabled={busy} className="flex flex-col gap-2">
        <legend className="text-small font-bold text-brown">
          {recipe.viewerRating ? 'Penilaianmu' : 'Beri penilaian'}
        </legend>
        <div className="flex items-center gap-1" onMouseLeave={() => setHovered(null)}>
          {scores.map((score) => (
            <button
              key={score}
              type="button"
              aria-label={`Beri ${score} bintang`}
              aria-pressed={recipe.viewerRating === score}
              disabled={busy}
              onMouseEnter={() => setHovered(score)}
              onFocus={() => setHovered(score)}
              onBlur={() => setHovered(null)}
              onClick={() => void submit(score)}
              className="rounded-md p-1 text-action transition-colors hover:text-brown focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-wait"
            >
              <Star
                aria-hidden="true"
                className={cn('h-7 w-7', score <= active ? 'fill-current' : 'fill-none')}
              />
            </button>
          ))}
          <span aria-live="polite" className="ml-2 text-small text-muted">
            {active > 0 ? scoreLabels[active as (typeof scores)[number]] : 'Pilih bintang'}
          </span>
        </div>
        <p className="text-small text-muted">
          {recipe.viewerRating
            ? `Kamu memberi ${recipe.viewerRating} dari 5 bintang. Klik bintang lain untuk mengubah.`
            : 'Satu penilaian per resep, bisa diubah kapan saja.'}
        </p>
      </fieldset>

      {recipe.viewerRating ? (
        <div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void removeRating()}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-md text-small font-bold text-action underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-60"
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
            Hapus penilaian
          </button>
        </div>
      ) : null}
    </div>
  )
}
