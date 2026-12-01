import { Link, Outlet } from 'react-router-dom'

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-bg lg:grid lg:grid-cols-2">
      <aside
        data-surface="inverse"
        className="relative hidden flex-col justify-between overflow-hidden p-10 lg:flex"
        aria-label="Tentang Resep Ibu"
      >
        <img
          src="/media/brand/auth-background.webp"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-inverse/95 via-inverse/80 to-inverse/65"
        />

        <Link
          to="/"
          className="relative flex items-center gap-2 rounded-sm text-h3 font-extrabold text-ink-inverse"
        >
          <span
            aria-hidden="true"
            className="grid h-9 w-9 place-items-center rounded-full bg-accent text-label text-ink"
          >
            RI
          </span>
          Resep Ibu
        </Link>

        <div className="relative flex max-w-md flex-col gap-4">
          <p className="eyebrow text-ink-inverse">Masak dengan tenang</p>
          <p className="text-h1 text-ink-inverse">
            Resep rumahan, tersimpan rapi dalam satu tempat.
          </p>
          <p className="text-body text-ink-inverse/85">
            Simpan resep favorit, bagikan resep keluarga, dan temukan inspirasi masakan sehari-hari.
          </p>
        </div>

        <p className="relative text-small text-ink-inverse/75">Data demo untuk Phase 1.</p>
      </aside>

      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <div className="relative h-44 w-full overflow-hidden sm:h-56 lg:hidden">
          <img
            src="/media/brand/auth-background.webp"
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-inverse/95 via-inverse/70 to-inverse/35"
          />
          <div className="absolute inset-0 flex flex-col justify-end gap-1 p-5">
            <p className="eyebrow text-ink-inverse">Masak dengan tenang</p>
            <p className="text-h3 text-ink-inverse">Resep rumahan, tersimpan rapi.</p>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-md">
            <Link
              to="/"
              className="mb-8 inline-flex items-center gap-2 rounded-sm text-h3 font-extrabold text-brown"
            >
              <span
                aria-hidden="true"
                className="grid h-9 w-9 place-items-center rounded-full bg-accent text-label text-ink"
              >
                RI
              </span>
              Resep Ibu
            </Link>
            <Outlet />
            <p className="mt-8 rounded-sm border border-border bg-surface px-4 py-3 text-small text-muted">
              Mode demo: sesi disimpan di browser ini. Ini bukan autentikasi nyata dan tidak boleh
              dipakai untuk data sungguhan.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
