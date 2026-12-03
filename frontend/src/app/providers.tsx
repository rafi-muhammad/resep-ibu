import type { ReactNode } from 'react'

import { ToastProvider } from '@/components/ui'
import { AuthProvider } from '@/features/auth'
import { SavedRecipesProvider } from '@/features/recipes/saved-recipes-provider'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <SavedRecipesProvider>{children}</SavedRecipesProvider>
      </AuthProvider>
    </ToastProvider>
  )
}
