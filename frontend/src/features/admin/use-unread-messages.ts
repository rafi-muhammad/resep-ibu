import { useEffect, useState } from 'react'

import { repositories } from '@/lib/api'

export const MESSAGES_CHANGED_EVENT = 'resep-ibu:messages-changed'

/** Beri tahu komponen lain (misalnya sidebar admin) bahwa status pesan berubah. */
export function notifyMessagesChanged() {
  window.dispatchEvent(new Event(MESSAGES_CHANGED_EVENT))
}

/** Jumlah pesan kontak yang belum dibaca untuk lencana navigasi admin. */
export function useUnreadMessages(): number {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let active = true

    function refresh() {
      repositories.contact
        .list()
        .then((messages) => {
          if (active) setCount(messages.filter((message) => !message.read).length)
        })
        .catch(() => {
          // Lencana bersifat pelengkap; kegagalan memuat tidak boleh mengganggu navigasi.
        })
    }

    refresh()
    window.addEventListener(MESSAGES_CHANGED_EVENT, refresh)

    return () => {
      active = false
      window.removeEventListener(MESSAGES_CHANGED_EVENT, refresh)
    }
  }, [])

  return count
}
