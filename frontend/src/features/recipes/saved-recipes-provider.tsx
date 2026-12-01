import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

import { useAuth } from '@/features/auth'
import { repositories } from '@/lib/api'

import { SavedRecipesContext, type SavedRecipesValue } from './saved-recipes-context'

/** Menyimpan status simpan sekali per sesi agar kartu resep tidak memanggil API berulang. */
export function SavedRecipesProvider({ children }: { children: ReactNode }) {
  const { user, status } = useAuth()
  const [savedIds, setSavedIds] = useState<ReadonlySet<string>>(() => new Set())
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(() => new Set())
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true

    if (status === 'loading') return undefined

    if (!user) {
      // oxlint-disable-next-line react/set-state-in-effect
      setSavedIds(new Set())
      // oxlint-disable-next-line react/set-state-in-effect
      setReady(true)
      return undefined
    }

    // oxlint-disable-next-line react/set-state-in-effect
    setReady(false)

    repositories.recipes
      .listSaved(user.id)
      .then((items) => {
        if (!active) return
        setSavedIds(new Set(items.map((item) => item.id)))
        setReady(true)
      })
      .catch(() => {
        if (!active) return
        setSavedIds(new Set())
        setReady(true)
      })

    return () => {
      active = false
    }
  }, [status, user])

  const toggle = useCallback(
    async (recipeId: string) => {
      if (!user) return null

      const wasSaved = savedIds.has(recipeId)
      setPendingIds((previous) => new Set(previous).add(recipeId))

      try {
        if (wasSaved) {
          await repositories.recipes.unsave(user.id, recipeId)
        } else {
          await repositories.recipes.save(user.id, recipeId)
        }

        setSavedIds((previous) => {
          const next = new Set(previous)
          if (wasSaved) next.delete(recipeId)
          else next.add(recipeId)
          return next
        })

        return !wasSaved
      } finally {
        setPendingIds((previous) => {
          const next = new Set(previous)
          next.delete(recipeId)
          return next
        })
      }
    },
    [savedIds, user],
  )

  const value = useMemo<SavedRecipesValue>(
    () => ({
      savedIds,
      ready,
      isSaved: (recipeId) => savedIds.has(recipeId),
      isBusy: (recipeId) => pendingIds.has(recipeId),
      toggle,
    }),
    [savedIds, pendingIds, ready, toggle],
  )

  return <SavedRecipesContext.Provider value={value}>{children}</SavedRecipesContext.Provider>
}
