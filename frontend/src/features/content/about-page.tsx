import { BookOpen, HeartHandshake, Sparkles, Users } from 'lucide-react'

import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  LinkButton,
  SectionHeader,
  Skeleton,
} from '@/components/ui'

import { useAbout } from './use-about'

const valueIcons = [BookOpen, Users, Sparkles]

const numberFormatter = new Intl.NumberFormat('id-ID')

function AboutSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-10">
      <span role="status" className="sr-only">
        Memuat halaman tentang…
      </span>
      <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
        <div className="flex flex-col gap-3">
          <Skeleton width={90} height={14} />
          <Skeleton width="80%" height={44} />
          <Skeleton width="90%" height={20} />
          <Skeleton width="70%" height={20} />
        </div>
        <Skeleton rounded="lg" className="aspect-[4/3] w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={`stat-skeleton-${index}`} rounded="md" className="h-24 w-full" />
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={`value-skeleton-${index}`} rounded="md" className="h-36 w-full" />
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={`team-skeleton-${index}`} rounded="md" className="h-52 w-full" />
        ))}
      </div>
    </div>
  )
}

/** Halaman Tentang Kami: cerita, statistik nyata dari data demo, nilai, tim, dan CTA. */
export function AboutPage() {
  const { data, loading, error, retry } = useAbout()

  if (loading) return <AboutSkeleton />

  if (error) {
    return (
      <ErrorState
        title="Halaman tentang gagal dimuat"
        description="Cerita dan tim belum bisa ditampilkan. Coba lagi sebentar."
        onRetry={retry}
      />
    )
  }

  if (!data) return null

  const { about, team, stats } = data

  const statItems = [
    { label: 'Resep aktif', value: stats.recipes },
    { label: 'Kategori', value: stats.categories },
    { label: 'Anggota tim', value: stats.team },
  ]

  return (
    <div className="flex flex-col gap-12 sm:gap-14">
      <section aria-label="Pengantar" className="grid gap-8 lg:grid-cols-2 lg:items-center">
        <div className="flex flex-col gap-4">
          <p className="eyebrow text-action">Tentang</p>
          <h1 className="text-h1 text-brown">{about.title}</h1>
          <p className="text-lg text-ink">{about.intro}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <LinkButton to="/resep">Jelajahi resep</LinkButton>
            <LinkButton to="/kontak" variant="secondary">
              Kirim masukan
            </LinkButton>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-lg border border-border">
          <img
            src="/media/brand/auth-background.webp"
            alt="Ilustrasi suasana dapur rumahan"
            width={1200}
            height={1600}
            className="aspect-[4/3] w-full object-cover lg:aspect-[4/5]"
          />
        </div>
      </section>

      <section aria-label="Resep Ibu dalam angka">
        <dl className="grid gap-4 sm:grid-cols-3">
          {statItems.map((item) => (
            <div
              key={item.label}
              className="flex flex-col gap-1 rounded-lg border border-border bg-surface px-5 py-4"
            >
              <dt className="text-small font-bold text-brown">{item.label}</dt>
              <dd className="text-h2 text-brown">{numberFormatter.format(item.value)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-label="Cerita Resep Ibu" className="flex max-w-3xl flex-col gap-4">
        <h2 className="text-h2 text-brown">Cerita kami</h2>
        {about.story.map((paragraph, index) => (
          <p key={`story-${index}`} className="text-body text-ink">
            {paragraph}
          </p>
        ))}
      </section>

      <section aria-label="Nilai yang kami pegang" className="flex flex-col gap-5">
        <SectionHeader
          title="Nilai yang kami pegang"
          description="Prinsip sederhana yang membentuk setiap halaman resep."
        />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {about.values.map((value, index) => {
            const Icon = valueIcons[index % valueIcons.length] ?? BookOpen
            return (
              <li key={value.title} className="h-full">
                <Card as="article" padding="lg" className="flex h-full flex-col gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-brown"
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="text-h3 text-brown">{value.title}</h3>
                  <p className="text-body text-muted">{value.description}</p>
                </Card>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-label="Tim Resep Ibu" className="flex flex-col gap-5">
        <SectionHeader
          title="Tim di balik layar"
          description="Nama dan peran di bawah ini adalah placeholder demo, bukan orang nyata."
        />
        {team.length === 0 ? (
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="Belum ada anggota tim"
            description="Informasi tim akan tampil di sini setelah tersedia."
          />
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((member) => (
              <li key={member.id} className="h-full">
                <Card as="article" padding="lg" className="flex h-full flex-col gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={member.avatar}
                      alt=""
                      width={64}
                      height={64}
                      loading="lazy"
                      className="h-16 w-16 rounded-full object-cover"
                    />
                    <div className="flex flex-col gap-1">
                      <h3 className="text-h3 text-brown">{member.name}</h3>
                      <Badge tone="accent">{member.role}</Badge>
                    </div>
                  </div>
                  <p className="text-body text-muted">{member.bio}</p>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        aria-label="Ajakan menghubungi"
        className="flex flex-col items-start justify-between gap-5 rounded-lg bg-inverse p-6 sm:flex-row sm:items-center sm:p-8"
      >
        <div className="flex flex-col gap-2">
          <h2 className="flex items-center gap-2 text-h3 text-ink-inverse">
            <HeartHandshake aria-hidden="true" className="h-5 w-5" />
            Punya pertanyaan atau masukan?
          </h2>
          <p className="max-w-2xl text-body text-ink-inverse/85">
            Kirim pesan lewat formulir kontak. Pesan masuk ke kotak masuk demo pengelola situs.
          </p>
        </div>
        <LinkButton to="/kontak">Hubungi kami</LinkButton>
      </section>
    </div>
  )
}
