import { PlaceholderPage } from '@/pages/placeholder-page'

export { AdminCategoriesPage } from '@/features/admin/categories-page'
export { AdminDashboardPage } from '@/features/admin/dashboard-page'
export { AdminRecipesPage } from '@/features/admin/recipes-page'
export { AdminUsersPage } from '@/features/admin/users-page'

export function AdminMessagesPage() {
  return (
    <PlaceholderPage
      eyebrow="Admin"
      title="Pesan masuk"
      description="Pesan dari formulir kontak akan tampil di sini."
    />
  )
}

export function AdminAboutPage() {
  return (
    <PlaceholderPage
      eyebrow="Admin"
      title="Konten tentang"
      description="Pengelolaan konten halaman tentang akan tampil di sini."
    />
  )
}
