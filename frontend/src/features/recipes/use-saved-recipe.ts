import { useCallback } from 'react'

import { useSavedRecipes } from './use-saved-recipes'

export interface SavedRecipeState {
  saved: boolean
  checking: boolean
  busy: boolean
  /** Mengembalikan status simpan terbaru; null bila tidak ada sesi. */
  toggle: () => Promise<boolean | null>
}

/** Status simpan resep dari provider global; tamu selalu `false`. */
export function useSavedRecipe(recipeId: string | undefined): SavedRecipeState {
  const { ready, isSaved, isBusy, toggle } = useSavedRecipes()

  const toggleRecipe = useCallback(async () => {
    if (!recipeId) return null
    return toggle(recipeId)
  }, [recipeId, toggle])

  return {
    saved: recipeId ? isSaved(recipeId) : false,
    checking: !ready,
    busy: recipeId ? isBusy(recipeId) : false,
    toggle: toggleRecipe,
  }
}
