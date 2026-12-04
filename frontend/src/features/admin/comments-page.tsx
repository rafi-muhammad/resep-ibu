import { MessageSquare, ShieldCheck, ShieldOff, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  PageHeader,
  Pagination,
  Spinner,
  useToast,
} from '@/components/ui'
import { repositories } from '@/lib/api'
import type { CommentStatus, RecipeComment } from '@/lib/api/types'

import { TableToolbar } from './components/table-toolbar'

const statusOptions = [
  { value: 'all', label: 'Semua komentar' },
  { value: 'visible', label: 'Tampil' },
  { value: 'hidden', label: 'Disembunyikan' },
]

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function AdminCommentsPage() {
  const { toast } = useToast()

  const [comments, setComments] = useState<RecipeComment[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  const [query, setQuery] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const [status, setStatus] = useState<'all' | CommentStatus>('all')

  const [busyId, setBusyId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<RecipeComment | null>(null)
  const [deleting, setDeleting] = useState(false)

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setAppliedQuery(query.trim())
      setPage(1)
    }, 300)

    return () => window.clearTimeout(timer)
  }, [query])

  useEffect(() => {
    let active = true
    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true)
    setError(false)

    repositories.comments
      .listForAdmin({ q: appliedQuery, status, page, perPage: 20 })
      .then((result) => {
        if (!active) return
        setComments(result.items)
        setTotal(result.total)
        setTotalPages(result.totalPages)
        setPage(result.page)
      })
      .catch(() => {
        if (active) setError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [appliedQuery, status, page, attempt])

  async function toggleStatus(comment: RecipeComment) {
    if (busyId) return
    setBusyId(comment.id)

    const next: CommentStatus = comment.status === 'visible' ? 'hidden' : 'visible'

    try {
      const updated = await repositories.comments.setStatus(comment.id, next)
      setComments((items) => items.map((item) => (item.id === updated.id ? updated : item)))
      toast({
        title: next === 'hidden' ? 'Komentar disembunyikan.' : 'Komentar ditampilkan kembali.',
        tone: 'success',
      })
    } catch (cause) {
      toast({
        title: 'Status komentar gagal diubah',
        description: cause instanceof Error ? cause.message : 'Coba lagi sebentar.',
        tone: 'danger',
      })
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete() {
    if (!deleteTarget || deleting) return
    setDeleting(true)

    try {
      await repositories.comments.remove(deleteTarget.id)
      setComments((items) => items.filter((item) => item.id !== deleteTarget.id))
      setTotal((value) => Math.max(0, value - 1))
      toast({ title: 'Komentar dihapus.', tone: 'success' })
      setDeleteTarget(null)
      setAttempt((value) => value + 1)
    } catch (cause) {
      toast({
        title: 'Komentar gagal dihapus',
        description: cause instanceof Error ? cause.message : 'Coba lagi sebentar.',
        tone: 'danger',
      })
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Admin"
        title="Moderasi komentar"
        description="Sembunyikan atau hapus komentar yang tidak pantas. Komentar tersembunyi tidak tampil di halaman resep."
      />

      <TableToolbar
        query={query}
        onQueryChange={setQuery}
        queryLabel="Cari komentar"
        queryPlaceholder="Cari isi komentar, penulis, atau judul resep…"
        filters={[
          {
            id: 'admin-comment-status',
            label: 'Status',
            value: status,
            options: statusOptions,
            onChange: (value) => {
              setStatus(value as 'all' | CommentStatus)
              setPage(1)
            },
          },
        ]}
        resultLabel={loading ? 'Memuat komentar…' : `${total} komentar`}
      />

      {error ? (
        <ErrorState
          title="Komentar gagal dimuat"
          description="Daftar komentar belum bisa ditampilkan. Coba lagi sebentar."
          onRetry={retry}
        />
      ) : loading ? (
        <div role="status" className="flex items-center gap-2 py-10 text-body text-muted">
          <Spinner className="h-5 w-5" />
          Memuat komentar
        </div>
      ) : comments.length === 0 ? (
        <EmptyState
          icon={<MessageSquare aria-hidden="true" className="h-6 w-6" />}
          title="Komentar tidak ditemukan"
          description="Ubah kata kunci atau filter status untuk melihat komentar lain."
        />
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {comments.map((comment) => (
              <li key={comment.id}>
                <Card padding="md" className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="text-small font-bold text-brown">{comment.author.name}</span>
                      <span className="text-label text-muted">
                        {dateFormatter.format(new Date(comment.createdAt))}
                        {comment.recipe ? (
                          <>
                            {' · '}
                            <Link
                              to={`/resep/${comment.recipe.slug}`}
                              className="underline-offset-4 hover:text-action hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                            >
                              {comment.recipe.title}
                            </Link>
                          </>
                        ) : null}
                      </span>
                    </div>
                    <Badge tone={comment.status === 'visible' ? 'success' : 'neutral'}>
                      {comment.status === 'visible' ? 'Tampil' : 'Disembunyikan'}
                    </Badge>
                  </div>

                  <p className="text-body whitespace-pre-line text-ink">{comment.body}</p>

                  <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={busyId === comment.id}
                      onClick={() => void toggleStatus(comment)}
                      leadingIcon={
                        comment.status === 'visible' ? (
                          <ShieldOff aria-hidden="true" className="h-4 w-4" />
                        ) : (
                          <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                        )
                      }
                    >
                      {comment.status === 'visible' ? 'Sembunyikan' : 'Tampilkan'}
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setDeleteTarget(comment)}
                      leadingIcon={<Trash2 aria-hidden="true" className="h-4 w-4" />}
                    >
                      Hapus
                    </Button>
                  </div>
                </Card>
              </li>
            ))}
          </ul>

          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus komentar ini?"
        description={
          deleteTarget
            ? `Komentar dari ${deleteTarget.author.name} akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`
            : undefined
        }
        confirmLabel="Hapus komentar"
        cancelLabel="Batal"
        tone="danger"
        pending={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null)
        }}
      />
    </div>
  )
}
