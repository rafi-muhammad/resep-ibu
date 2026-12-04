import { Layers, Plus } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  PageHeader,
  Spinner,
  useToast,
} from '@/components/ui'
import { repositories } from '@/lib/api'
import type { Category, Status } from '@/lib/api/types'

import { CategoryFormDialog } from './components/category-form-dialog'
import { DataTable, type DataTableColumn } from './components/data-table'
import { RowActions } from './components/row-actions'
import { TableToolbar } from './components/table-toolbar'

const statusLabels: Record<Status, string> = {
  active: 'Aktif',
  inactive: 'Nonaktif',
}

const statusOptions = [
  { value: 'all', label: 'Semua status' },
  { value: 'active', label: 'Aktif' },
  { value: 'inactive', label: 'Nonaktif' },
]

export function AdminCategoriesPage() {
  const { toast } = useToast()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [statusTarget, setStatusTarget] = useState<Category | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)
  const [busy, setBusy] = useState(false)

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  useEffect(() => {
    let active = true
    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true)
    setError(false)

    repositories.categories
      .list({ scope: 'admin' })
      .then((items) => {
        if (!active) return
        setCategories(items)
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

  const term = query.trim().toLowerCase()
  const filtered = categories.filter((category) => {
    const matchesQuery =
      term.length === 0 ||
      category.name.toLowerCase().includes(term) ||
      category.slug.toLowerCase().includes(term) ||
      category.description.toLowerCase().includes(term)
    const matchesStatus = statusFilter === 'all' || category.status === statusFilter
    return matchesQuery && matchesStatus
  })

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(category: Category) {
    setEditing(category)
    setFormOpen(true)
  }

  function handleSaved(saved: Category, mode: 'create' | 'edit') {
    setCategories((items) =>
      mode === 'create'
        ? [...items, saved]
        : items.map((item) => (item.id === saved.id ? saved : item)),
    )
    toast({
      title: mode === 'create' ? 'Kategori ditambahkan' : 'Kategori diperbarui',
      description:
        mode === 'create'
          ? `${saved.name} tersedia dengan slug ${saved.slug}.`
          : `Perubahan pada ${saved.name} sudah disimpan.`,
      tone: 'success',
    })
    setFormOpen(false)
    setEditing(null)
  }

  async function handleStatusChange() {
    if (!statusTarget || busy) return

    const nextStatus: Status = statusTarget.status === 'active' ? 'inactive' : 'active'
    setBusy(true)

    try {
      const updated = await repositories.categories.update(statusTarget.id, {
        status: nextStatus,
      })
      setCategories((items) => items.map((item) => (item.id === updated.id ? updated : item)))
      toast({
        title: nextStatus === 'active' ? 'Kategori diaktifkan' : 'Kategori dinonaktifkan',
        description: `${updated.name} kini berstatus ${statusLabels[nextStatus].toLowerCase()}.`,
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
      await repositories.categories.remove(deleteTarget.id)
      setCategories((items) => items.filter((item) => item.id !== deleteTarget.id))
      toast({
        title: 'Kategori dihapus',
        description: `${deleteTarget.name} sudah dihapus dari daftar kategori.`,
        tone: 'success',
      })
      setDeleteTarget(null)
    } catch (cause) {
      toast({
        title: 'Kategori gagal dihapus',
        description:
          cause instanceof Error
            ? cause.message
            : 'Kategori masih dipakai resep dan tidak dapat dihapus.',
        tone: 'danger',
      })
      setDeleteTarget(null)
    } finally {
      setBusy(false)
    }
  }

  const columns: DataTableColumn<Category>[] = [
    {
      key: 'category',
      header: 'Kategori',
      cell: (category) => (
        <div className="min-w-0">
          <p className="text-small font-bold text-brown">{category.name}</p>
          <p className="text-label text-muted">/{category.slug}</p>
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Deskripsi',
      hideOnCard: true,
      className: 'hidden xl:table-cell',
      cell: (category) => (
        <span className="line-clamp-2 max-w-md text-small text-muted">{category.description}</span>
      ),
    },
    {
      key: 'recipeCount',
      header: 'Resep aktif',
      cell: (category) => <span className="font-bold text-brown">{category.recipeCount}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (category) => (
        <Badge tone={category.status === 'active' ? 'success' : 'neutral'}>
          {statusLabels[category.status]}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      className: 'text-right',
      cell: (category) => (
        <RowActions label={`Aksi untuk ${category.name}`} className="flex-nowrap">
          <Button variant="ghost" size="sm" onClick={() => openEdit(category)}>
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="whitespace-nowrap"
            onClick={() => setStatusTarget(category)}
          >
            {category.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-danger"
            onClick={() => setDeleteTarget(category)}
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
        title="Kelola kategori"
        description="Tambah, ubah, dan atur status kategori. Kategori yang masih dipakai resep tidak dapat dihapus."
        actions={
          <Button
            className="whitespace-nowrap"
            leadingIcon={<Plus aria-hidden="true" className="h-4 w-4" />}
            onClick={openCreate}
          >
            Tambah kategori
          </Button>
        }
      />

      {error ? (
        <ErrorState
          title="Kategori gagal dimuat"
          description="Daftar kategori admin belum bisa ditampilkan. Coba lagi sebentar."
          onRetry={retry}
        />
      ) : loading ? (
        <div className="flex items-center gap-2 py-10 text-body text-muted" role="status">
          <Spinner className="h-5 w-5" />
          Memuat kategori
        </div>
      ) : (
        <>
          <TableToolbar
            query={query}
            onQueryChange={setQuery}
            queryLabel="Cari kategori"
            queryPlaceholder="Cari nama, slug, atau deskripsi…"
            filters={[
              {
                id: 'admin-category-status',
                label: 'Status kategori',
                value: statusFilter,
                options: statusOptions,
                onChange: setStatusFilter,
              },
            ]}
            resultLabel={`${filtered.length} dari ${categories.length} kategori`}
          />

          <DataTable
            rows={filtered}
            columns={columns}
            getRowKey={(category) => category.id}
            caption="Daftar kategori dengan jumlah resep dan status"
            empty={
              <EmptyState
                icon={<Layers aria-hidden="true" className="h-6 w-6" />}
                title="Kategori tidak ditemukan"
                description="Ubah kata kunci atau filter status untuk melihat kategori lain."
                action={
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setQuery('')
                      setStatusFilter('all')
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

      <CategoryFormDialog
        open={formOpen}
        category={editing}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        title={
          statusTarget?.status === 'active' ? 'Nonaktifkan kategori ini?' : 'Aktifkan kategori ini?'
        }
        description={
          statusTarget
            ? statusTarget.status === 'active'
              ? `${statusTarget.name} tidak akan tampil sebagai kategori aktif sampai diaktifkan kembali.`
              : `${statusTarget.name} akan tampil kembali sebagai kategori aktif.`
            : undefined
        }
        confirmLabel={statusTarget?.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
        cancelLabel="Batal"
        tone={statusTarget?.status === 'active' ? 'danger' : 'default'}
        pending={busy}
        onConfirm={() => void handleStatusChange()}
        onCancel={() => {
          if (!busy) setStatusTarget(null)
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus kategori ini?"
        description={
          deleteTarget
            ? deleteTarget.recipeCount > 0
              ? `${deleteTarget.name} masih dipakai ${deleteTarget.recipeCount} resep aktif sehingga tidak dapat dihapus.`
              : `${deleteTarget.name} akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`
            : undefined
        }
        confirmLabel="Hapus kategori"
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
