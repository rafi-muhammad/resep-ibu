import { Link, useLocation } from 'react-router-dom'

import { cn } from '@/lib/cn'

import { publicNavItems } from './nav-items'

export function DesktopNav() {
  const { pathname } = useLocation()

  return (
    <nav aria-label="Navigasi utama">
      <ul className="flex items-center gap-1">
        {publicNavItems.map((item) => {
          const active = item.isActive(pathname)

          return (
            <li key={item.to}>
              <Link
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-11 items-center rounded-full px-4 text-small font-bold transition-colors duration-fast',
                  active
                    ? 'bg-surface-strong text-brown'
                    : 'text-brown/85 hover:bg-surface hover:text-brown',
                )}
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
