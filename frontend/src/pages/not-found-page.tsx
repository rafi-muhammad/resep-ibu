import { Compass, Search } from 'lucide-react'

import { LinkButton } from '@/components/ui'

export function NotFoundPage() {
  return (
    <section className="relative mx-auto flex max-w-2xl flex-col items-center gap-5 overflow-hidden rounded-2xl border border-border bg-surface px-6 py-14 text-center shadow-sm sm:px-10">
      <div
        aria-hidden="true"
        className="absolute -top-20 -right-16 h-56 w-56 rounded-full bg-accent/15 blur-3xl"
      />
      <span
        aria-hidden="true"
        className="relative grid h-16 w-16 place-items-center rounded-full border border-border bg-white text-action shadow-sm"
      >
        <Compass className="h-8 w-8" />
      </span>
      <p className="eyebrow-chip relative">Error 404</p>
      <h1 className="relative text-h1 text-brown">Halaman tidak ditemukan</h1>
      <p className="measure relative text-body text-muted">
        Alamat yang kamu buka tidak tersedia atau sudah berpindah. Coba kembali ke beranda atau
        jelajahi daftar resep.
      </p>
      <div className="relative mt-2 flex flex-wrap justify-center gap-3">
        <LinkButton to="/">Kembali ke beranda</LinkButton>
        <LinkButton
          to="/resep"
          variant="secondary"
          leadingIcon={<Search aria-hidden="true" className="h-4 w-4" />}
        >
          Lihat semua resep
        </LinkButton>
      </div>
    </section>
  )
}
