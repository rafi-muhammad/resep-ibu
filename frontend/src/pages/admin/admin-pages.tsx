import { PlaceholderPage } from '@/pages/placeholder-page'

export { AdminDashboardPage } from '@/features/admin/dashboard-page'
export { AdminUsersPage } from '@/features/admin/users-page'

export function AdminRecipesPage() {
  return (
    <PlaceholderPage
      eyebrow="Admin"
      title="Kelola resep"
      description="Daftar dan moderasi resep akan tampil di sini."
    />
  )
}

export function AdminCategoriesPage() {
  return (
    <PlaceholderPage
      eyebrow="Admin"
      title="Kelola kategori"
      description="Pengelolaan kategori resep akan tampil di sini."
    />
  )
}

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
