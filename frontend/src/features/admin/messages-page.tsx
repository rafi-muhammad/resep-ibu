import { Inbox } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  PageHeader,
  Spinner,
  useToast,
} from '@/components/ui'
import { repositories } from '@/lib/api'
import type { ContactMessage } from '@/lib/api/types'

import { MessageDetail } from './components/message-detail'
import { MessageList } from './components/message-list'
import { TableToolbar } from './components/table-toolbar'
import { notifyMessagesChanged } from './use-unread-messages'

const readFilterOptions = [
  { value: 'all', label: 'Semua pesan' },
  { value: 'unread', label: 'Belum dibaca' },
  { value: 'read', label: 'Sudah dibaca' },
]

export function AdminMessagesPage() {
  const { toast } = useToast()
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [readFilter, setReadFilter] = useState('all')
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null)
  const [busy, setBusy] = useState(false)

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  useEffect(() => {
    let active = true
    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true)
    setError(false)

    repositories.contact
      .list()
      .then((items) => {
        if (!active) return
        setMessages(items)
        setSelectedId((current) =>
          current && items.some((item) => item.id === current) ? current : (items[0]?.id ?? null),
        )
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
  const filtered = useMemo(
    () =>
      messages.filter((message) => {
        const matchesQuery =
          term.length === 0 ||
          message.subject.toLowerCase().includes(term) ||
          message.name.toLowerCase().includes(term) ||
          message.email.toLowerCase().includes(term) ||
          message.message.toLowerCase().includes(term)
        const matchesRead =
          readFilter === 'all' || (readFilter === 'read' ? message.read : !message.read)
        return matchesQuery && matchesRead
      }),
    [messages, term, readFilter],
  )

  const selected = messages.find((message) => message.id === selectedId) ?? null
  const unreadCount = messages.filter((message) => !message.read).length

  async function handleSelect(message: ContactMessage) {
    setSelectedId(message.id)

    if (message.read) return

    try {
      const updated = await repositories.contact.markRead(message.id, true)
      setMessages((items) => items.map((item) => (item.id === updated.id ? updated : item)))
      notifyMessagesChanged()
    } catch (cause) {
      toast({
        title: 'Status baca gagal disimpan',
        description: cause instanceof Error ? cause.message : 'Coba lagi.',
        tone: 'danger',
      })
    }
  }

  async function handleToggleRead(message: ContactMessage) {
    if (busy) return

    setBusy(true)

    try {
      const updated = await repositories.contact.markRead(message.id, !message.read)
      setMessages((items) => items.map((item) => (item.id === updated.id ? updated : item)))
      notifyMessagesChanged()
      toast({
        title: updated.read ? 'Pesan ditandai sudah dibaca' : 'Pesan ditandai belum dibaca',
        description: `Status baca “${updated.subject}” sudah diperbarui.`,
        tone: 'success',
      })
    } catch (cause) {
      toast({
        title: 'Status baca gagal diubah',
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
      await repositories.contact.remove(deleteTarget.id)
      const remaining = messages.filter((item) => item.id !== deleteTarget.id)
      setMessages(remaining)
      setSelectedId((current) =>
        current === deleteTarget.id ? (remaining[0]?.id ?? null) : current,
      )
      toast({
        title: 'Pesan dihapus',
        description: `Pesan “${deleteTarget.subject}” sudah dihapus dari kotak masuk.`,
        tone: 'success',
      })
      notifyMessagesChanged()
      setDeleteTarget(null)
    } catch (cause) {
      toast({
        title: 'Pesan gagal dihapus',
        description: cause instanceof Error ? cause.message : 'Coba lagi.',
        tone: 'danger',
      })
      setDeleteTarget(null)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Admin"
        title="Pesan masuk"
        description="Pesan dari formulir kontak tampil di sini. Tandai status baca atau hapus pesan yang sudah ditangani."
      />

      {error ? (
        <ErrorState
          title="Pesan gagal dimuat"
          description="Kotak masuk belum bisa ditampilkan. Coba lagi sebentar."
          onRetry={retry}
        />
      ) : loading ? (
        <div className="flex items-center gap-2 py-10 text-body text-muted" role="status">
          <Spinner className="h-5 w-5" />
          Memuat pesan
        </div>
      ) : (
        <>
          <TableToolbar
            query={query}
            onQueryChange={setQuery}
            queryLabel="Cari pesan"
            queryPlaceholder="Cari subjek, nama, atau isi pesan…"
            filters={[
              {
                id: 'admin-message-read',
                label: 'Status baca',
                value: readFilter,
                options: readFilterOptions,
                onChange: setReadFilter,
              },
            ]}
            resultLabel={`${filtered.length} dari ${messages.length} pesan · ${unreadCount} belum dibaca`}
          />

          <div className="grid gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start">
            <div className="min-w-0">
              <MessageList
                messages={filtered}
                selectedId={selectedId}
                onSelect={(message) => void handleSelect(message)}
                empty={
                  <EmptyState
                    icon={<Inbox aria-hidden="true" className="h-6 w-6" />}
                    title="Pesan tidak ditemukan"
                    description="Ubah kata kunci atau filter status baca untuk melihat pesan lain."
                    action={
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setQuery('')
                          setReadFilter('all')
                        }}
                      >
                        Reset filter
                      </Button>
                    }
                  />
                }
              />
            </div>

            <div className="min-w-0 lg:sticky lg:top-6">
              <MessageDetail
                message={selected}
                pending={busy}
                onToggleRead={(message) => void handleToggleRead(message)}
                onDelete={(message) => setDeleteTarget(message)}
              />
            </div>
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus pesan ini?"
        description={
          deleteTarget
            ? `Pesan “${deleteTarget.subject}” dari ${deleteTarget.name} akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`
            : undefined
        }
        confirmLabel="Hapus pesan"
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
