import { Link } from 'react-router-dom'

import { Avatar, LinkButton } from '@/components/ui'

export interface UserMenuUser {
  name: string
  role: 'user' | 'admin'
  avatar?: string
}

export interface UserMenuProps {
  /** Sesi pengguna dari AuthProvider; tanpa user, menu menampilkan tautan tamu. */
  user?: UserMenuUser | null
  onLogout?: () => void
}

export function UserMenu({ user, onLogout }: UserMenuProps) {
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          to="/masuk"
          className="inline-flex min-h-11 items-center rounded-full px-3 text-small font-bold text-brown hover:bg-surface"
        >
          Masuk
        </Link>
        <LinkButton to="/daftar" size="sm" variant="primary">
          Daftar Gratis
        </LinkButton>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2">
      {user.role === 'admin' ? (
        <Link
          to="/admin"
          className="inline-flex min-h-11 items-center rounded-full px-3 text-small font-bold text-brown hover:bg-surface"
        >
          Admin
        </Link>
      ) : null}
      <Link
        to="/profil"
        className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-small font-bold text-brown hover:bg-surface/60"
      >
        <Avatar src={user.avatar} name={user.name} size="sm" />
        <span className="hidden max-w-32 truncate xl:inline" title={user.name}>
          {user.name}
        </span>
      </Link>
      {onLogout ? (
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex min-h-11 items-center rounded-full px-3 text-small font-bold text-brown hover:bg-surface"
        >
          Keluar
        </button>
      ) : null}
    </div>
  )
}
