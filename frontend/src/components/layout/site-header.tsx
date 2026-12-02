import { Menu } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { IconButton, SearchField } from '@/components/ui'
import { useAuth, useLogout } from '@/features/auth'

import { BrandLogo } from './brand-logo'
import { Container } from './container'
import { DesktopNav } from './desktop-nav'
import { MobileNav } from './mobile-nav'
import { UserMenu } from './user-menu'

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const { user, status } = useAuth()
  const logout = useLogout()

  const menuUser = user ? { name: user.name, role: user.role, avatar: user.avatar } : null

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur-md">
      <Container className="flex h-20 items-center gap-4">
        <Link
          to="/"
          aria-label="Resep Ibu, ke beranda"
          className="flex shrink-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <BrandLogo />
        </Link>

        <div className="hidden flex-1 justify-center lg:flex">
          <DesktopNav />
        </div>

        <div className="ml-auto hidden items-center gap-3 md:flex">
          <SearchField
            variant="header"
            className="hidden w-48 xl:block xl:w-60"
            placeholder="Cari resep cepat…"
            onSubmit={(value) =>
              navigate(value ? `/resep?q=${encodeURIComponent(value)}` : '/resep')
            }
          />
          <UserMenu user={menuUser} onLogout={logout} />
        </div>

        <IconButton
          label="Buka menu navigasi"
          icon={<Menu aria-hidden="true" className="h-5 w-5" />}
          onClick={() => setMenuOpen(true)}
          className="ml-auto md:hidden"
        />
      </Container>

      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} />
      {status === 'loading' ? (
        <span className="sr-only" role="status">
          Memeriksa sesi
        </span>
      ) : null}
    </header>
  )
}
