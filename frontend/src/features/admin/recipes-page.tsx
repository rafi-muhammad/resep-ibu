import { BookOpen } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  Badge,
  Button,
  ConfirmDialog,
  Dialog,
  EmptyState,
  ErrorState,
  PageHeader,
  Select,
  Spinner,
  useToast,
} from '@/components/ui'
import { repositories } from '@/lib/api'
import type { Category, Recipe, RecipeStatus } from '@/lib/api/types'

import { DataTable, type DataTableColumn } from './components/data-table'
import { RowActions } from './components/row-actions'
import { TableToolbar } from './components/table-toolbar'

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const statusLabels: Record<RecipeStatus, string> = {
  active: 'Aktif',
  draft: 'Draf',
  inactive: 'Nonaktif',
}

const statusOptions = [
  { value: 'active', label: 'Aktif' },
  { value: 'draft', label: 'Draf' },
  { value: 'inactive', label: 'Nonaktif' },
]

const statusFilterOptions = [{ value: 'all', label: 'Semua status' }, ...statusOptions]

export function AdminRecipesPage() {
  const { toast } = useToast()
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusTarget, setStatusTarget] = useState<Recipe | null>(null)
  const [nextStatus, setNextStatus] = useState<RecipeStatus>('active')
  const [deleteTarget, setDeleteTarget] = useState<Recipe | null>(null)
  const [busy, setBusy] = useState(false)

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  useEffect(() => {
    let active = true
    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true)
    setError(false)

    Promise.all([
      repositories.recipes.list({ perPage: 200, sort: 'terbaru', scope: 'admin' }),
      repositories.categories.list({ scope: 'admin' }),
    ])
      .then(([recipePage, categoryList]) => {
        if (!active) return
        setRecipes(recipePage.items)
        setCategories(categoryList)
      })
      .catch(() => {
        if (!active) return
        setError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [attempt])

  const categoryNames = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  )

  const categoryOptions = useMemo(
    () => [
      { value: 'all', label: 'Semua kategori' },
      ...categories.map((category) => ({ value: category.id, label: category.name })),
    ],
    [categories],
  )

  const term = query.trim().toLowerCase()
  const filtered = recipes.filter((recipe) => {
    const matchesQuery =
      term.length === 0 ||
      recipe.title.toLowerCase().includes(term) ||
      recipe.excerpt.toLowerCase().includes(term)
    const matchesStatus = statusFilter === 'all' || recipe.status === statusFilter
    const matchesCategory = categoryFilter === 'all' || recipe.categoryId === categoryFilter
    return matchesQuery && matchesStatus && matchesCategory
  })

  function openStatusDialog(recipe: Recipe) {
    setStatusTarget(recipe)
    setNextStatus(recipe.status === 'active' ? 'inactive' : 'active')
  }

  async function handleStatusChange() {
    if (!statusTarget || busy) return

    setBusy(true)

    try {
      const updated = await repositories.recipes.updateStatus(statusTarget.id, nextStatus)
      setRecipes((items) => items.map((item) => (item.id === updated.id ? updated : item)))
      toast({
        title: 'Status resep diperbarui',
        description: `${updated.title} kini berstatus ${statusLabels[updated.status].toLowerCase()}.`,
        tone: 'success',
      })
      setStatusTarget(null)
    } catch (cause) {
      toast({
        title: 'Status gagal diubah',
        description: cause instanceof Error ? cause.message : 'Coba lagi.',
        tone: 'danger',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget || busy) return

    setBusy(true)

    try {
      await repositories.recipes.remove(deleteTarget.id, { scope: 'admin' })
      setRecipes((items) => items.filter((item) => item.id !== deleteTarget.id))
      toast({
        title: 'Resep dihapus',
        description: `${deleteTarget.title} hilang dari daftar publik dan resep tersimpan.`,
        tone: 'success',
      })
      setDeleteTarget(null)
    } catch (cause) {
      toast({
        title: 'Resep gagal dihapus',
        description: cause instanceof Error ? cause.message : 'Coba lagi.',
        tone: 'danger',
      })
    } finally {
      setBusy(false)
    }
  }

  const columns: DataTableColumn<Recipe>[] = [
    {
      key: 'recipe',
      header: 'Resep',
      cell: (recipe) => (
        <div className="min-w-0">
          <p className="text-small font-bold text-brown">{recipe.title}</p>
          <p className="line-clamp-2 text-label text-muted">{recipe.excerpt}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Kategori',
      cell: (recipe) => (
        <span className="whitespace-nowrap">
          {categoryNames.get(recipe.categoryId) ?? 'Tanpa kategori'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (recipe) => (
        <Badge tone={recipe.status === 'active' ? 'success' : 'neutral'}>
          {statusLabels[recipe.status]}
        </Badge>
      ),
    },
    {
      key: 'publishedAt',
      header: 'Tanggal',
      hideOnCard: true,
      className: 'hidden xl:table-cell',
      cell: (recipe) => (
        <span className="whitespace-nowrap">
          {dateFormatter.format(new Date(recipe.publishedAt))}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      className: 'text-right',
      cell: (recipe) => (
        <RowActions label={`Aksi untuk ${recipe.title}`} className="flex-nowrap">
          <Link
            to={`/resep/${recipe.slug}`}
            className="inline-flex min-h-9 items-center rounded-sm px-2 text-small font-bold text-brown underline-offset-4 hover:underline"
          >
            Lihat
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="whitespace-nowrap"
            onClick={() => openStatusDialog(recipe)}
          >
            Ubah status
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-danger"
            onClick={() => setDeleteTarget(recipe)}
          >
            Hapus
          </Button>
        </RowActions>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Admin"
        title="Kelola resep"
        description="Cari, filter, ubah status, dan hapus resep. Perubahan langsung terlihat di halaman publik."
      />

      {error ? (
        <ErrorState
          title="Resep gagal dimuat"
          description="Daftar resep admin belum bisa ditampilkan. Coba lagi sebentar."
          onRetry={retry}
        />
      ) : loading ? (
        <div className="flex items-center gap-2 py-10 text-body text-muted" role="status">
          <Spinner className="h-5 w-5" />
          Memuat resep
        </div>
      ) : (
        <>
          <TableToolbar
            query={query}
            onQueryChange={setQuery}
            queryLabel="Cari resep"
            queryPlaceholder="Cari judul atau ringkasan…"
            filters={[
              {
                id: 'admin-recipe-status',
                label: 'Status resep',
                value: statusFilter,
                options: statusFilterOptions,
                onChange: setStatusFilter,
              },
              {
                id: 'admin-recipe-category',
                label: 'Kategori',
                value: categoryFilter,
                options: categoryOptions,
                onChange: setCategoryFilter,
              },
            ]}
            resultLabel={`${filtered.length} dari ${recipes.length} resep`}
          />

          <DataTable
            rows={filtered}
            columns={columns}
            getRowKey={(recipe) => recipe.id}
            caption="Daftar seluruh resep dengan kategori dan status"
            empty={
              <EmptyState
                icon={<BookOpen aria-hidden="true" className="h-6 w-6" />}
                title="Resep tidak ditemukan"
                description="Ubah kata kunci, status, atau kategori untuk melihat resep lain."
                action={
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setQuery('')
                      setStatusFilter('all')
                      setCategoryFilter('all')
                    }}
                  >
                    Reset filter
                  </Button>
                }
              />
            }
          />
        </>
      )}

      <Dialog
        open={Boolean(statusTarget)}
        onClose={() => {
          if (!busy) setStatusTarget(null)
        }}
        title="Ubah status resep"
        size="sm"
        footer={
          <>
            <Button variant="secondary" disabled={busy} onClick={() => setStatusTarget(null)}>
              Batal
            </Button>
            <Button loading={busy} onClick={() => void handleStatusChange()}>
              Simpan status
            </Button>
          </>
        }
      >
        {statusTarget ? (
          <div className="flex flex-col gap-3">
            <p className="text-body text-muted">
              Ubah status <strong className="text-brown">{statusTarget.title}</strong>? Resep
              nonaktif dan draf tidak tampil di daftar publik.
            </p>
            <div className="flex flex-col gap-1">
              <label htmlFor="admin-recipe-next-status" className="text-small font-bold text-brown">
                Status baru
              </label>
              <Select
                id="admin-recipe-next-status"
                value={nextStatus}
                onChange={(event) => setNextStatus(event.target.value as RecipeStatus)}
                options={statusOptions}
                disabled={busy}
              />
            </div>
          </div>
        ) : null}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus resep ini?"
        description={
          deleteTarget
            ? `"${deleteTarget.title}" akan dihapus dari daftar publik dan resep tersimpan. Tindakan ini tidak bisa dibatalkan.`
            : undefined
        }
        confirmLabel="Hapus resep"
        cancelLabel="Batal"
        tone="danger"
        pending={busy}
        onConfirm={() => void handleDelete()}
        onCancel={() => {
          if (!busy) setDeleteTarget(null)
        }}
      />
    </div>
  )
}
