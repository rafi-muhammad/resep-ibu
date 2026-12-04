import {
  BookOpen,
  Info,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Tags,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

import { Dialog } from '@/components/ui'
import { useUnreadMessages } from '@/features/admin/use-unread-messages'
import { cn } from '@/lib/cn'

import { BrandLogo } from './brand-logo'

interface AdminNavItem {
  label: string
  to: string
  icon: LucideIcon
  exact?: boolean
}

const adminNavItems: AdminNavItem[] = [
  { label: 'Dasbor', to: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Resep', to: '/admin/resep', icon: BookOpen },
  { label: 'Kategori', to: '/admin/kategori', icon: Tags },
  { label: 'Pengguna', to: '/admin/pengguna', icon: Users },
  { label: 'Komentar', to: '/admin/komentar', icon: MessageSquare },
  { label: 'Pesan', to: '/admin/pesan', icon: Mail },
  { label: 'Tentang', to: '/admin/tentang', icon: Info },
]

function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const unreadMessages = useUnreadMessages()

  return (
    <nav aria-label="Navigasi admin">
      <ul className="flex flex-col gap-1">
        {adminNavItems.map((item) => {
          const active = item.exact
            ? pathname === item.to
            : pathname.startsWith(`${item.to}/`) || pathname === item.to
          const showUnread = item.to === '/admin/pesan' && unreadMessages > 0
          const Icon = item.icon

          return (
            <li key={item.to}>
              <Link
                to={item.to}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-3 rounded-full px-4 text-small font-bold transition-colors duration-fast',
                  active ? 'bg-surface-strong text-brown' : 'text-brown hover:bg-surface/60',
                )}
              >
                <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
                {item.label}
                {showUnread ? (
                  <span className="ml-auto inline-flex min-w-6 items-center justify-center rounded-full bg-danger px-1.5 py-0.5 text-label font-extrabold text-ink-inverse">
                    {unreadMessages}
                    <span className="sr-only"> pesan belum dibaca</span>
                  </span>
                ) : null}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function AdminBrand() {
  return (
    <Link
      to="/admin"
      aria-label="Admin Resep Ibu, ke dasbor"
      className="flex items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <BrandLogo className="h-7" />
      <span className="rounded-full bg-surface-strong px-2 py-0.5 text-label font-extrabold tracking-wide text-brown uppercase">
        Admin
      </span>
    </Link>
  )
}

export interface AdminSidebarProps {
  open: boolean
  onClose: () => void
}

export function AdminSidebar({ open, onClose }: AdminSidebarProps) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-border px-5">
          <AdminBrand />
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          <AdminNav />
        </div>
        <div className="border-t border-border p-3">
          <Link
            to="/"
            className="flex min-h-11 items-center rounded-full px-4 text-small font-bold text-muted hover:bg-surface/60 hover:text-brown"
          >
            Lihat situs publik
          </Link>
        </div>
      </aside>

      <Dialog open={open} onClose={onClose} title="Menu admin" size="sm">
        <AdminNav onNavigate={onClose} />
      </Dialog>
    </>
  )
}
