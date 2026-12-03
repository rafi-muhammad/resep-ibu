import { BookOpen, Share2, Users } from 'lucide-react'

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

const valueIcons = [BookOpen, Users, Share2]

const numberFormatter = new Intl.NumberFormat('id-ID')

/** Keahlian yang ditampilkan pada kartu tim, mengikuti konten halaman Tentang. */
const roleExpertise: Record<string, string> = {
  'Full Stack Developer': 'Frontend & Backend',
  'System Analyst': 'Arsitektur Sistem',
  'UI/UX Designer': 'Desain Produk',
}

function AboutSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-10">
      <span role="status" className="sr-only">
        Memuat halaman tentang…
      </span>
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="flex flex-col gap-3 lg:col-span-7">
          <Skeleton width={90} height={14} />
          <Skeleton width="80%" height={44} />
          <Skeleton width="90%" height={20} />
          <Skeleton width="70%" height={20} />
        </div>
        <Skeleton rounded="lg" className="aspect-[4/3] w-full lg:col-span-5 lg:aspect-[3/4]" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={`stat-skeleton-${index}`} rounded="lg" className="h-24 w-full" />
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={`value-skeleton-${index}`} rounded="lg" className="h-36 w-full" />
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={`team-skeleton-${index}`} rounded="lg" className="h-52 w-full" />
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
    { label: 'Resep teruji', value: stats.recipes },
    { label: 'Kategori', value: stats.categories },
    { label: 'Dapur uji coba', value: stats.team },
  ]

  return (
    <div className="flex flex-col gap-14 sm:gap-16">
      <section
        aria-label="Pengantar"
        className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14"
      >
        <div className="flex flex-col gap-6 lg:col-span-7">
          <p className="eyebrow-chip">Tentang Kami</p>
          <h1 className="max-w-3xl text-h1 text-brown">{about.title}</h1>
          <p className="measure text-lg text-muted">{about.intro}</p>

          <Card padding="lg" className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 text-h3 text-brown">
              <BookOpen aria-hidden="true" className="h-5 w-5 text-action" />
              Cerita Kami
            </h2>
            {about.story.map((paragraph, index) => (
              <p
                key={`story-${index}`}
                className={
                  index === about.story.length - 1
                    ? 'border-l-2 border-action pl-3 text-small leading-relaxed font-medium text-action italic'
                    : 'text-small leading-relaxed text-muted'
                }
              >
                {paragraph}
              </p>
            ))}
          </Card>

          <div className="flex flex-wrap gap-3">
            <LinkButton to="/resep">Jelajahi resep</LinkButton>
            <LinkButton to="/kontak" variant="secondary">
              Kirim masukan
            </LinkButton>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative mx-auto max-w-md lg:max-w-none">
            <div
              aria-hidden="true"
              className="absolute -top-4 -right-4 -z-10 h-64 w-64 rounded-full bg-surface-strong blur-3xl"
            />
            <div className="relative overflow-hidden rounded-xl border-4 border-white shadow-lg">
              <img
                src="/media/brand/auth-background.webp"
                alt="Suasana dapur rumahan Resep Ibu"
                width={1200}
                height={1600}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover lg:aspect-[3/4]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-brown/70 via-transparent to-transparent"
              />
              <div className="absolute right-5 bottom-5 left-5 text-ink-inverse">
                <Badge tone="accent" className="mb-1">
                  Dapur Nusantara
                </Badge>
                <p className="text-small font-medium text-ink-inverse/90">
                  Kelezatan sejati dari bumbu ulek tradisional dan rempah pilihan keluarga.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Resep Ibu dalam angka">
        <dl className="grid gap-4 sm:grid-cols-3">
          {statItems.map((item) => (
            <div
              key={item.label}
              className="flex flex-col gap-1 rounded-lg border border-border bg-white px-5 py-5 text-center shadow-sm"
            >
              <dd className="text-h2 leading-none text-action">
                {numberFormatter.format(item.value)}
              </dd>
              <dt className="text-label font-medium text-muted">{item.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section
        aria-label="Nilai yang kami pegang"
        className="rounded-xl border border-border bg-surface/50 px-5 py-10 sm:px-8"
      >
        <SectionHeader
          eyebrow="Prinsip Dapur"
          title="Nilai yang kami pegang"
          description="Prinsip sederhana yang membentuk setiap petunjuk takaran dan langkah memasak."
        />
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {about.values.map((value, index) => {
            const Icon = valueIcons[index % valueIcons.length] ?? BookOpen
            return (
              <li key={value.title} className="h-full">
                <Card as="article" padding="lg" className="flex h-full flex-col gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-12 w-12 items-center justify-center rounded-lg bg-surface text-action"
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="text-h3 text-brown">{value.title}</h3>
                  <p className="text-body text-muted">{value.description}</p>
                </Card>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-label="Tim Resep Ibu" className="flex flex-col gap-6">
        <SectionHeader
          eyebrow="Di Balik Layar"
          title="Tim di balik layar"
          description="Para pemerhati kuliner dan juru masak yang berdedikasi menjaga cita rasa dapur rumah."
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
                      className="h-14 w-14 rounded-full border-2 border-border object-cover"
                    />
                    <div className="flex min-w-0 flex-col gap-1">
                      <h3 className="text-base font-bold text-brown">{member.name}</h3>
                      <p className="text-small font-bold text-action">{member.role}</p>
                    </div>
                  </div>
                  <p className="text-small text-muted">{member.bio}</p>
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3">
                    <Badge tone="neutral">{roleExpertise[member.role] ?? 'Tim Resep Ibu'}</Badge>
                    <span className="text-label font-bold text-muted">{member.role}</span>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        aria-label="Ajakan menghubungi"
        className="relative overflow-hidden rounded-xl border border-border bg-gradient-to-r from-surface via-bg to-surface-strong px-6 py-10 shadow-sm sm:px-10"
      >
        <div
          aria-hidden="true"
          className="absolute -right-12 -bottom-12 h-64 w-64 rounded-full bg-accent/10 blur-2xl"
        />
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex max-w-2xl flex-col gap-2">
            <p className="eyebrow text-action">Mari Terhubung</p>
            <h2 className="text-h2 text-brown">Mari rawat bersama khazanah rasa dapur rumah.</h2>
            <p className="text-body text-muted">
              Kirimkan cerita kuliner, koreksi takaran bumbu, atau pesan hangat Anda langsung ke
              meja kurator dapur Resep Ibu.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <LinkButton to="/kontak">Hubungi kami</LinkButton>
            <LinkButton to="/bagikan" variant="secondary">
              Bagikan resep
            </LinkButton>
          </div>
        </div>
      </section>
    </div>
  )
}
