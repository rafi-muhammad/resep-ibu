import { BookmarkMinus, BookmarkX } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

import { Alert, Button, EmptyState, LinkButton, Spinner, useToast } from '@/components/ui'
import { RecipeCard } from '@/components/recipe'
import { useAuth } from '@/features/auth'
import { repositories } from '@/lib/api'
import type { Recipe } from '@/lib/api/types'

export function SavedRecipesPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [busyId, setBusyId] = useState<string | null>(null)

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  useEffect(() => {
    if (!user) return

    let active = true
    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true)
    setError(null)

    repositories.recipes
      .listSaved(user.id)
      .then((items) => {
        if (!active) return
        setRecipes(items)
      })
      .catch(() => {
        if (!active) return
        setError('Daftar resep tersimpan gagal dimuat. Coba lagi.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [user, attempt])

  async function handleUnsave(recipe: Recipe) {
    if (!user || busyId) return

    setBusyId(recipe.id)

    try {
      await repositories.recipes.unsave(user.id, recipe.id)
      setRecipes((items) => items.filter((item) => item.id !== recipe.id))
      toast({
        title: 'Resep dilepas',
        description: `"${recipe.title}" tidak lagi tersimpan.`,
        tone: 'success',
      })
    } catch (cause) {
      toast({
        title: 'Gagal melepas resep',
        description: cause instanceof Error ? cause.message : 'Coba lagi.',
        tone: 'danger',
      })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="eyebrow text-action">Akun</p>
        <h1 className="text-h1 text-brown">Resep disimpan</h1>
        <p className="text-body text-muted">
          Resep yang kamu simpan dari halaman detail untuk dimasak nanti.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-8 text-body text-muted" role="status">
          <Spinner className="h-5 w-5" />
          Memuat resep tersimpan
        </div>
      ) : null}

      {error ? (
        <Alert tone="danger" title="Resep tersimpan gagal dimuat">
          <div className="flex flex-col gap-2">
            <p>{error}</p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="self-start"
              onClick={retry}
            >
              Coba lagi
            </Button>
          </div>
        </Alert>
      ) : null}

      {!loading && !error && recipes.length === 0 ? (
        <EmptyState
          icon={<BookmarkX aria-hidden="true" className="h-6 w-6" />}
          title="Belum ada resep tersimpan"
          description="Tekan Simpan resep pada halaman detail agar resep muncul di sini."
          action={<LinkButton to="/resep">Jelajahi resep</LinkButton>}
        />
      ) : null}

      {!loading && !error && recipes.length > 0 ? (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {recipes.map((recipe) => (
            <li key={recipe.id} className="flex flex-col gap-2">
              <RecipeCard recipe={recipe} />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="self-start"
                loading={busyId === recipe.id}
                disabled={Boolean(busyId)}
                leadingIcon={<BookmarkMinus aria-hidden="true" className="h-4 w-4" />}
                onClick={() => void handleUnsave(recipe)}
              >
                Lepas simpan
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
