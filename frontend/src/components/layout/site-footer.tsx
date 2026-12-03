import { Link } from 'react-router-dom'

import { BrandLogo } from './brand-logo'
import { Container } from './container'

const currentYear = new Date().getFullYear()

const exploreLinks = [
  { label: 'Semua resep', to: '/resep' },
  { label: 'Resep populer', to: '/resep/populer' },
  { label: 'Kategori masakan', to: '/kategori' },
  { label: 'Bagikan resep', to: '/bagikan' },
]

const aboutLinks = [
  { label: 'Tentang kami', to: '/tentang' },
  { label: 'Kontak & saran', to: '/kontak' },
]

const accountLinks = [
  { label: 'Masuk', to: '/masuk' },
  { label: 'Daftar gratis', to: '/daftar' },
  { label: 'Profil saya', to: '/profil' },
  { label: 'Resep disimpan', to: '/profil/disimpan' },
]

function FooterNav({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return (
    <nav aria-label={`Navigasi footer: ${title}`}>
      <h2 className="text-label font-extrabold tracking-[0.12em] text-brown uppercase">{title}</h2>
      <ul className="mt-3 grid gap-0.5">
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
    <footer className="mt-auto border-t border-border bg-bg">
      <Container className="grid gap-8 py-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="flex max-w-sm flex-col gap-4">
          <Link
            to="/"
            aria-label="Resep Ibu, ke beranda"
            className="w-fit rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <BrandLogo className="h-9" />
          </Link>
          <p className="text-small leading-relaxed text-muted">
            Kumpulan resep masakan rumahan autentik untuk dimasak bersama keluarga. Data demo untuk
            Phase 1.
          </p>
        </div>

        <FooterNav title="Jelajahi" links={exploreLinks} />
        <FooterNav title="Mengenal Kami" links={aboutLinks} />
        <FooterNav title="Akun" links={accountLinks} />
      </Container>

      <Container className="flex flex-col gap-2 border-t border-border py-6 text-small text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {currentYear} Resep Ibu. Seluruh hak cipta dilindungi.</p>
        <p>Dirawat dari kehangatan dapur Indonesia.</p>
      </Container>
    </footer>
  )
}
