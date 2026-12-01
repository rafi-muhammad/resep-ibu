import { Link } from 'react-router-dom'

import { Container } from './container'

const currentYear = new Date().getFullYear()

const exploreLinks = [
  { label: 'Semua resep', to: '/resep' },
  { label: 'Resep populer', to: '/resep/populer' },
  { label: 'Kategori', to: '/kategori' },
  { label: 'Bagikan resep', to: '/bagikan' },
]

const aboutLinks = [
  { label: 'Tentang kami', to: '/tentang' },
  { label: 'Kontak', to: '/kontak' },
]

function FooterNav({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return (
    <nav aria-label={`Navigasi footer: ${title}`}>
      <h2 className="text-small font-bold text-brown">{title}</h2>
      <ul className="mt-3 grid gap-1">
        {links.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              className="inline-flex min-h-11 items-center rounded-sm text-small text-muted hover:text-action hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-surface/40">
      <Container className="grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
        <div className="flex max-w-sm flex-col gap-3">
          <p className="flex items-center gap-2 text-h3 font-extrabold text-brown">
            <span
              aria-hidden="true"
              className="grid h-8 w-8 place-items-center rounded-full bg-accent text-label text-ink"
            >
              RI
            </span>
            Resep Ibu
          </p>
          <p className="text-small text-muted">
            Kumpulan resep masakan rumahan untuk dimasak bersama keluarga.
          </p>
          <p className="text-small text-muted">Data demo untuk Phase 1.</p>
        </div>

        <FooterNav title="Jelajahi" links={exploreLinks} />
        <FooterNav title="Resep Ibu" links={aboutLinks} />
      </Container>

      <Container className="border-t border-border py-4">
        <p className="text-small text-muted">© {currentYear} Resep Ibu.</p>
      </Container>
    </footer>
  )
}
