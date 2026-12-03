import { useContext } from 'react'

import {
  SavedRecipesContext,
  savedRecipesFallback,
  type SavedRecipesValue,
} from './saved-recipes-context'

/** Status simpan resep global; di luar provider memakai nilai cadangan tanpa aksi. */
export function useSavedRecipes(): SavedRecipesValue {
  return useContext(SavedRecipesContext) ?? savedRecipesFallback
}
