import { BookOpen, FileText, Mail, Users } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { Badge, EmptyState, ErrorState, PageHeader, SectionHeader, Spinner } from '@/components/ui'
import { repositories } from '@/lib/api'
import type { AdminSummary, ContactMessage, Recipe } from '@/lib/api/types'

import { StatCard } from './components/stat-card'

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const statusLabels: Record<Recipe['status'], string> = {
  active: 'Aktif',
  draft: 'Draf',
  inactive: 'Nonaktif',
}

interface DashboardData {
  summary: AdminSummary
  messages: ContactMessage[]
  recipes: Recipe[]
}

export function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  useEffect(() => {
    let active = true
    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true)
    setError(false)

    Promise.all([
      repositories.admin.getSummary(),
      repositories.contact.list(),
      repositories.recipes.list({ sort: 'terbaru', perPage: 5, scope: 'admin' }),
    ])
      .then(([summary, messages, recipes]) => {
        if (!active) return
        setData({ summary, messages: messages.slice(0, 5), recipes: recipes.items })
      })
      .catch(() => {
        if (!active) return
        setError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [attempt])

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Admin"
        title="Dasbor"
        description="Ringkasan isi situs yang dihitung langsung dari data demo tersimpan."
      />

      {error ? (
        <ErrorState
          title="Dasbor gagal dimuat"
          description="Ringkasan admin belum bisa ditampilkan. Coba lagi sebentar."
          onRetry={retry}
        />
      ) : loading || !data ? (
        <div className="flex items-center gap-2 py-10 text-body text-muted" role="status">
          <Spinner className="h-5 w-5" />
          Memuat ringkasan admin
        </div>
      ) : (
        <>
          <section aria-label="Statistik ringkasan">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Resep aktif"
                value={data.summary.activeRecipes}
                hint={`${data.summary.recipes} resep total`}
                icon={BookOpen}
              />
              <StatCard
                label="Resep draf"
                value={data.summary.draftRecipes}
                hint="Belum tampil di daftar publik"
                icon={FileText}
              />
              <StatCard
                label="Pengguna aktif"
                value={data.summary.activeUsers}
                hint={`${data.summary.users} pengguna terdaftar`}
                icon={Users}
              />
              <StatCard
                label="Pesan belum dibaca"
                value={data.summary.unreadMessages}
                hint={`${data.summary.messages} pesan masuk`}
                icon={Mail}
              />
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-2">
            <section aria-label="Pesan terbaru" className="flex flex-col gap-3">
              <SectionHeader
                title="Pesan terbaru"
                description="Lima pesan terakhir dari formulir kontak."
                action={
                  <Link
                    to="/admin/pesan"
                    className="text-small font-bold text-action underline-offset-4 hover:underline"
                  >
                    Lihat semua
                  </Link>
                }
              />
              <div className="rounded-lg border border-border bg-white shadow-sm">
                {data.messages.length === 0 ? (
                  <div className="p-4">
                    <EmptyState
                      icon={<Mail aria-hidden="true" className="h-6 w-6" />}
                      title="Belum ada pesan"
                      description="Pesan dari formulir kontak akan muncul di sini."
                    />
                  </div>
                ) : (
                  <ul className="divide-y divide-border">
                    {data.messages.map((message) => (
                      <li key={message.id} className="flex flex-col gap-1 px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="min-w-0 flex-1 text-small font-bold text-brown">
                            {message.subject}
                          </p>
                          {!message.read ? <Badge tone="accent">Belum dibaca</Badge> : null}
                        </div>
                        <p className="text-small text-muted">
                          {message.name} · {dateFormatter.format(new Date(message.createdAt))}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            <section aria-label="Resep terbaru" className="flex flex-col gap-3">
              <SectionHeader
                title="Resep terbaru"
                description="Lima resep terakhir yang masuk ke katalog."
                action={
                  <Link
                    to="/admin/resep"
                    className="text-small font-bold text-action underline-offset-4 hover:underline"
                  >
                    Kelola resep
                  </Link>
                }
              />
              <div className="rounded-lg border border-border bg-white shadow-sm">
                {data.recipes.length === 0 ? (
                  <div className="p-4">
                    <EmptyState
                      icon={<BookOpen aria-hidden="true" className="h-6 w-6" />}
                      title="Belum ada resep"
                      description="Resep yang dibagikan akan muncul di sini."
                    />
                  </div>
                ) : (
                  <ul className="divide-y divide-border">
                    {data.recipes.map((recipe) => (
                      <li key={recipe.id} className="flex flex-col gap-1 px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/resep/${recipe.slug}`}
                            className="min-w-0 flex-1 text-small font-bold text-brown underline-offset-4 hover:underline"
                          >
                            {recipe.title}
                          </Link>
                          <Badge tone={recipe.status === 'active' ? 'success' : 'neutral'}>
                            {statusLabels[recipe.status]}
                          </Badge>
                        </div>
                        <p className="text-small text-muted">
                          {dateFormatter.format(new Date(recipe.publishedAt))}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>

          <section aria-label="Aktivitas simpan" className="flex flex-col gap-2">
            <SectionHeader
              title="Aktivitas simpan"
              description="Jumlah resep yang disimpan pengguna di browser demo."
            />
            <p className="text-body text-muted">
              <span className="font-bold text-brown">{data.summary.savedRecipes}</span> resep
              tersimpan di {data.summary.users} akun pengguna.
            </p>
          </section>
        </>
      )}
    </div>
  )
}
