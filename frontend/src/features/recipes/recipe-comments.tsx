import { MessageCircle, Pencil, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

import {
  Avatar,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  FormField,
  LinkButton,
  Pagination,
  Spinner,
  Textarea,
  useToast,
} from '@/components/ui'
import { buildLoginPath, useAuth } from '@/features/auth'
import { repositories } from '@/lib/api'
import type { RecipeComment } from '@/lib/api/types'

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const PER_PAGE = 5

export interface RecipeCommentsProps {
  slug: string
}

/** Daftar komentar publik dengan pagination, plus form untuk pengguna aktif. */
export function RecipeComments({ slug }: RecipeCommentsProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const location = useLocation()

  const [comments, setComments] = useState<RecipeComment[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  const [draft, setDraft] = useState('')
  const [fieldError, setFieldError] = useState<string | undefined>()
  const [posting, setPosting] = useState(false)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<RecipeComment | null>(null)
  const [deleting, setDeleting] = useState(false)

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  useEffect(() => {
    let active = true
    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true)
    setError(false)

    repositories.comments
      .list(slug, page, PER_PAGE)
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
  }, [slug, page, attempt])

  function startEdit(comment: RecipeComment) {
    setEditingId(comment.id)
    setEditDraft(comment.body)
  }

  async function handleCreate() {
    if (posting) return
    setPosting(true)
    setFieldError(undefined)

    try {
      await repositories.comments.create(slug, draft)
      setDraft('')
      setPage(1)
      setAttempt((value) => value + 1)
      toast({ title: 'Komentar terkirim.', tone: 'success' })
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Komentar gagal dikirim.'
      setFieldError(message)
      toast({ title: 'Komentar gagal dikirim', description: message, tone: 'danger' })
    } finally {
      setPosting(false)
    }
  }

  async function handleUpdate(comment: RecipeComment) {
    if (savingEdit) return
    setSavingEdit(true)

    try {
      const updated = await repositories.comments.update(comment.id, editDraft)
      setComments((items) => items.map((item) => (item.id === updated.id ? updated : item)))
      setEditingId(null)
      toast({ title: 'Komentar diperbarui.', tone: 'success' })
    } catch (cause) {
      toast({
        title: 'Komentar gagal diperbarui',
        description: cause instanceof Error ? cause.message : 'Coba lagi sebentar.',
        tone: 'danger',
      })
    } finally {
      setSavingEdit(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget || deleting) return
    setDeleting(true)

    try {
      await repositories.comments.remove(deleteTarget.id)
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

  const canModify = (comment: RecipeComment) =>
    Boolean(user && (user.id === comment.authorId || user.role === 'admin'))

  return (
    <section aria-label="Komentar" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-baseline gap-2">
        <h2 className="text-h2 text-brown">Komentar</h2>
        {!loading && !error ? <span className="text-small text-muted">({total})</span> : null}
      </div>

      {user ? (
        <Card padding="lg" className="flex flex-col gap-3">
          <FormField
            id="comment-body"
            label="Tulis komentar"
            hint="3–1.000 karakter. Komentar tampil setelah dikirim."
            error={fieldError}
          >
            <Textarea
              value={draft}
              maxLength={1000}
              placeholder="Bagikan pengalamanmu memasak resep ini…"
              onChange={(event) => setDraft(event.target.value)}
            />
          </FormField>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-small text-muted">{draft.trim().length}/1.000</span>
            <Button
              onClick={() => void handleCreate()}
              loading={posting}
              disabled={draft.trim().length < 3}
              leadingIcon={<MessageCircle aria-hidden="true" className="h-4 w-4" />}
            >
              Kirim komentar
            </Button>
          </div>
        </Card>
      ) : (
        <Card padding="lg" className="flex flex-col gap-3">
          <p className="text-body text-muted">
            Masuk untuk ikut berkomentar. Tamu tetap dapat membaca semua komentar.
          </p>
          <div>
            <LinkButton to={buildLoginPath(location.pathname)} variant="secondary" size="sm">
              Masuk untuk berkomentar
            </LinkButton>
          </div>
        </Card>
      )}

      {error ? (
        <ErrorState
          title="Komentar gagal dimuat"
          description="Daftar komentar belum bisa ditampilkan. Coba lagi sebentar."
          onRetry={retry}
        />
      ) : loading ? (
        <div role="status" className="flex items-center gap-2 py-6 text-small text-muted">
          <Spinner className="h-4 w-4" />
          Memuat komentar
        </div>
      ) : comments.length === 0 ? (
        <EmptyState
          icon={<MessageCircle aria-hidden="true" className="h-6 w-6" />}
          title="Belum ada komentar"
          description="Jadilah yang pertama membagikan pengalaman memasak resep ini."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {comments.map((comment) => (
            <li key={comment.id}>
              <Card padding="md" className="flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <Avatar src={comment.author.avatar} name={comment.author.name} size="md" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="text-small font-bold text-brown">{comment.author.name}</span>
                      <time dateTime={comment.createdAt} className="text-label text-muted">
                        {dateFormatter.format(new Date(comment.createdAt))}
                      </time>
                      {comment.updatedAt !== comment.createdAt ? (
                        <span className="text-label text-muted">(diedit)</span>
                      ) : null}
                    </div>

                    {editingId === comment.id ? (
                      <div className="flex flex-col gap-2">
                        <Textarea
                          aria-label="Ubah isi komentar"
                          value={editDraft}
                          maxLength={1000}
                          rows={3}
                          onChange={(event) => setEditDraft(event.target.value)}
                        />
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            loading={savingEdit}
                            disabled={editDraft.trim().length < 3}
                            onClick={() => void handleUpdate(comment)}
                          >
                            Simpan
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={savingEdit}
                            onClick={() => setEditingId(null)}
                          >
                            Batal
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-body whitespace-pre-line text-ink">{comment.body}</p>
                    )}
                  </div>
                </div>

                {canModify(comment) && editingId !== comment.id ? (
                  <div className="flex flex-wrap gap-3 border-t border-border pt-3">
                    <button
                      type="button"
                      onClick={() => startEdit(comment)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-md text-small font-bold text-action underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    >
                      <Pencil aria-hidden="true" className="h-4 w-4" />
                      Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(comment)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-md text-small font-bold text-danger underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    >
                      <Trash2 aria-hidden="true" className="h-4 w-4" />
                      Hapus
                    </button>
                  </div>
                ) : null}
              </Card>
            </li>
          ))}
        </ul>
      )}

      {!loading && !error && totalPages > 1 ? (
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus komentar ini?"
        description={
          deleteTarget
            ? `Komentar dari ${deleteTarget.author.name} akan dihapus permanen.`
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
    </section>
  )
}
