import { BookOpen, Plus, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

import {
  Alert,
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  LinkButton,
  Spinner,
  useToast,
} from '@/components/ui'
import { RecipeCard } from '@/components/recipe'
import { useAuth } from '@/features/auth'
import { repositories } from '@/lib/api'
import type { Recipe } from '@/lib/api/types'

const statusLabels: Record<Recipe['status'], string> = {
  active: 'Aktif',
  draft: 'Draf',
  inactive: 'Nonaktif',
}

export function MyRecipesPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [selected, setSelected] = useState<Recipe | null>(null)
  const [deleting, setDeleting] = useState(false)

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  useEffect(() => {
    if (!user) return

    let active = true
    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true)
    setError(null)

    repositories.recipes
      .listByAuthor(user.id)
      .then((items) => {
        if (!active) return
        setRecipes(items)
      })
      .catch(() => {
        if (!active) return
        setError('Daftar resep gagal dimuat. Coba lagi.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [user, attempt])

  async function handleDelete() {
    if (!selected || deleting) return

    setDeleting(true)

    try {
      await repositories.recipes.remove(selected.id, { scope: 'owned' })
      setRecipes((items) => items.filter((recipe) => recipe.id !== selected.id))
      toast({
        title: 'Resep dihapus',
        description: 'Resep hilang dari daftar publik dan resep tersimpan.',
        tone: 'success',
      })
      setSelected(null)
    } catch (cause) {
      toast({
        title: 'Resep gagal dihapus',
        description: cause instanceof Error ? cause.message : 'Coba lagi.',
        tone: 'danger',
      })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="eyebrow-chip">Akun</p>
        <h1 className="text-h1 text-brown">Resep saya</h1>
        <p className="text-body text-muted">Resep yang kamu bagikan dari form kontribusi.</p>
      </div>

      <div>
        <LinkButton to="/bagikan" size="sm">
          <Plus aria-hidden="true" className="h-4 w-4" />
          Bagikan resep baru
        </LinkButton>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-8 text-body text-muted" role="status">
          <Spinner className="h-5 w-5" />
          Memuat resep saya
        </div>
      ) : null}

      {error ? (
        <Alert tone="danger" title="Resep gagal dimuat">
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
          icon={<BookOpen aria-hidden="true" className="h-6 w-6" />}
          title="Belum ada resep"
          description="Bagikan resep pertamamu agar muncul di sini dan di daftar resep publik."
          action={<LinkButton to="/bagikan">Mulai bagikan resep</LinkButton>}
        />
      ) : null}

      {!loading && !error && recipes.length > 0 ? (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {recipes.map((recipe) => (
            <li key={recipe.id} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <Badge tone={recipe.status === 'active' ? 'success' : 'neutral'}>
                  {statusLabels[recipe.status]}
                </Badge>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-danger"
                  leadingIcon={<Trash2 aria-hidden="true" className="h-4 w-4" />}
                  onClick={() => setSelected(recipe)}
                >
                  Hapus
                </Button>
              </div>
              <RecipeCard recipe={recipe} />
            </li>
          ))}
        </ul>
      ) : null}

      <ConfirmDialog
        open={Boolean(selected)}
        title="Hapus resep ini?"
        description={
          selected
            ? `"${selected.title}" akan dihapus dari daftar publik dan resep tersimpan. Tindakan ini tidak bisa dibatalkan.`
            : undefined
        }
        confirmLabel="Hapus resep"
        cancelLabel="Batal"
        tone="danger"
        pending={deleting}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleting) setSelected(null)
        }}
      />
    </div>
  )
}
