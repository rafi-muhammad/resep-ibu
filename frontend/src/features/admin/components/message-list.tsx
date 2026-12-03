import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'
import type { ContactMessage } from '@/lib/api/types'
import { contactTopicLabel } from '@/lib/contact-topics'

export interface MessageListProps {
  messages: ContactMessage[]
  selectedId: string | null
  onSelect: (message: ContactMessage) => void
  empty?: ReactNode
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

/** Daftar pesan kontak yang dapat dipilih lewat tombol dan keyboard. */
export function MessageList({ messages, selectedId, onSelect, empty }: MessageListProps) {
  if (messages.length === 0) {
    return <>{empty}</>
  }

  return (
    <ul aria-label="Daftar pesan" className="flex flex-col gap-2">
      {messages.map((message) => {
        const selected = message.id === selectedId

        return (
          <li key={message.id}>
            <button
              type="button"
              onClick={() => onSelect(message)}
              aria-current={selected ? 'true' : undefined}
              className={cn(
                'flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors duration-fast focus-visible:outline-2 focus-visible:outline-offset-2',
                selected
                  ? 'border-action bg-surface'
                  : 'border-border bg-white hover:bg-surface/60',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full',
                  message.read ? 'bg-border' : 'bg-action',
                )}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                  <span
                    className={cn(
                      'min-w-0 truncate text-small text-brown',
                      message.read ? 'font-bold' : 'font-extrabold',
                    )}
                  >
                    {message.subject}
                  </span>
                  <time
                    dateTime={message.createdAt}
                    className="shrink-0 whitespace-nowrap text-label text-muted"
                  >
                    {dateFormatter.format(new Date(message.createdAt))}
                  </time>
                </span>
                <span className="truncate text-label text-muted">
                  {contactTopicLabel(message.topic)} · {message.name} · {message.email}
                </span>
                <span className="line-clamp-1 text-label text-muted">{message.message}</span>
                {message.read ? null : <span className="sr-only">Belum dibaca</span>}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
