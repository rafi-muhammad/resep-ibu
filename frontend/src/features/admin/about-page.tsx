import { useCallback, useEffect, useState } from 'react'

import { ErrorState, PageHeader, Spinner } from '@/components/ui'
import { repositories } from '@/lib/api'
import type { AboutContent, TeamMember } from '@/lib/api/types'

import { AboutForm } from './components/about-form'
import { TeamEditor } from './components/team-editor'

export function AdminAboutPage() {
  const [about, setAbout] = useState<AboutContent | null>(null)
  const [team, setTeam] = useState<TeamMember[]>([])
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
      repositories.content.getAbout(),
      repositories.content.listTeam({ scope: 'admin' }),
    ])
      .then(([aboutContent, members]) => {
        if (!active) return
        setAbout(aboutContent)
        setTeam(members)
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
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Admin"
        title="Konten tentang"
        description="Perbarui judul, cerita, nilai, dan anggota tim yang tampil di halaman tentang."
      />

      {error ? (
        <ErrorState
          title="Konten tentang gagal dimuat"
          description="Konten belum bisa ditampilkan. Coba lagi sebentar."
          onRetry={retry}
        />
      ) : loading || !about ? (
        <div className="flex items-center gap-2 py-10 text-body text-muted" role="status">
          <Spinner className="h-5 w-5" />
          Memuat konten tentang
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <AboutForm about={about} onSaved={(saved) => setAbout(saved)} />
          <TeamEditor members={team} onChange={setTeam} />
        </div>
      )}
    </div>
  )
}
