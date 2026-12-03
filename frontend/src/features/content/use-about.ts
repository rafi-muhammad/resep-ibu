import { useCallback, useEffect, useState } from 'react'

import { repositories } from '@/lib/api'
import type { AboutContent, TeamMember } from '@/lib/api/types'

export interface AboutStats {
  recipes: number
  categories: number
  team: number
}

export interface AboutData {
  about: AboutContent
  team: TeamMember[]
  stats: AboutStats
}

export interface AboutState {
  data: AboutData | null
  loading: boolean
  error: Error | null
  retry: () => void
}

/** Memuat konten Tentang Kami dan anggota tim aktif. */
export function useAbout(): AboutState {
  const [data, setData] = useState<AboutData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [attempt, setAttempt] = useState(0)

  const retry = useCallback(() => {
    setAttempt((value) => value + 1)
  }, [])

  useEffect(() => {
    let active = true

    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true)
    setError(null)

    Promise.all([
      repositories.content.getAbout(),
      repositories.content.listTeam(),
      repositories.recipes.list({ perPage: 1, status: 'active' }),
      repositories.categories.list(),
    ])
      .then(([about, team, recipes, categories]) => {
        if (!active) return
        const activeTeam = team.filter((member) => member.status === 'active')
        setData({
          about,
          team: activeTeam,
          stats: {
            recipes: recipes.total,
            categories: categories.length,
            team: activeTeam.length,
          },
        })
        setLoading(false)
      })
      .catch((cause: unknown) => {
        if (!active) return
        setError(cause instanceof Error ? cause : new Error('Gagal memuat konten tentang.'))
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [attempt])

  return { data, loading, error, retry }
}
