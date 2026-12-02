import { MailOpen, Trash2 } from 'lucide-react'

import { Badge, Button, EmptyState } from '@/components/ui'
import type { ContactMessage } from '@/lib/api/types'
import { contactTopicLabel } from '@/lib/contact-topics'

export interface MessageDetailProps {
  message: ContactMessage | null
  pending?: boolean
  onToggleRead: (message: ContactMessage) => void
  onDelete: (message: ContactMessage) => void
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/** Isi satu pesan kontak beserta aksi status baca dan hapus. */
export function MessageDetail({
  message,
  pending = false,
  onToggleRead,
  onDelete,
}: MessageDetailProps) {
  if (!message) {
    return (
      <EmptyState
        icon={<MailOpen aria-hidden="true" className="h-6 w-6" />}
        title="Belum ada pesan dipilih"
        description="Pilih salah satu pesan di daftar untuk membaca isinya."
      />
    )
  }

  return (
    <article
      aria-label="Isi pesan"
      className="flex flex-col gap-5 rounded-lg border border-border bg-white p-4 shadow-sm sm:p-6"
    >
      <header className="flex flex-col gap-3 border-b border-border pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="neutral">{contactTopicLabel(message.topic)}</Badge>
          <Badge tone={message.read ? 'neutral' : 'accent'}>
            {message.read ? 'Sudah dibaca' : 'Belum dibaca'}
          </Badge>
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-h3 break-words text-brown">{message.subject}</h2>
          <p className="text-small break-words text-muted">
            Dari <span className="font-bold text-brown">{message.name}</span> · {message.email}
          </p>
        </div>
        <time dateTime={message.createdAt} className="text-label text-muted">
          {dateFormatter.format(new Date(message.createdAt))}
        </time>
      </header>

      <p className="text-body whitespace-pre-line break-words text-ink">{message.message}</p>

      <div className="flex flex-wrap gap-3 border-t border-border pt-4">
        <Button
          variant="secondary"
          loading={pending}
          onClick={() => onToggleRead(message)}
          leadingIcon={<MailOpen aria-hidden="true" className="h-4 w-4" />}
        >
          {message.read ? 'Tandai belum dibaca' : 'Tandai sudah dibaca'}
        </Button>
        <Button
          variant="ghost"
          className="text-danger"
          disabled={pending}
          onClick={() => onDelete(message)}
          leadingIcon={<Trash2 aria-hidden="true" className="h-4 w-4" />}
        >
          Hapus pesan
        </Button>
      </div>
    </article>
  )
}
