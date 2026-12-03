import { createContext } from 'react'

export interface SavedRecipesValue {
  /** Id resep yang disimpan pengguna aktif. */
  savedIds: ReadonlySet<string>
  /** True setelah daftar simpanan selesai dimuat untuk sesi aktif. */
  ready: boolean
  isSaved: (recipeId: string) => boolean
  isBusy: (recipeId: string) => boolean
  /** Mengembalikan status terbaru; null bila tidak ada sesi. */
  toggle: (recipeId: string) => Promise<boolean | null>
}

export const SavedRecipesContext = createContext<SavedRecipesValue | null>(null)

/**
 * Nilai cadangan di luar provider: tombol simpan menjadi no-op agar komponen
 * tetap bisa dirender dalam test komponen terisolasi.
 */
export const savedRecipesFallback: SavedRecipesValue = {
  savedIds: new Set(),
  ready: true,
  isSaved: () => false,
  isBusy: () => false,
  toggle: async () => null,
}
