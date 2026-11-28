import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { AppProviders } from '@/app/providers'
import { routes } from '@/app/router'
import { repositories } from '@/lib/api'
import { STORAGE_NAMESPACE } from '@/lib/api/mock/store'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  return router
}

function seedSession(userId: string) {
  window.localStorage.setItem(
    `${STORAGE_NAMESPACE}session`,
    JSON.stringify({ userId, startedAt: new Date().toISOString() }),
  )
}

async function createRecipe(authorId: string, title: string) {
  return repositories.recipes.create(
    {
      title,
      excerpt: 'Resep uji untuk daftar resep akun.',
      story: 'Cerita resep uji yang cukup panjang untuk validasi.',
      categoryId: 'category-makanan-berkuah',
      prepMinutes: 10,
      cookMinutes: 20,
      servings: 4,
      difficulty: 'mudah',
      ingredients: [{ items: ['500 gram ayam', '1 liter air', '2 siung bawang putih'] }],
      steps: ['Rebus ayam.', 'Tambahkan bumbu dan masak hingga matang.'],
      status: 'active',
    },
    authorId,
  )
}

beforeEach(() => {
  vi.stubEnv('VITE_MOCK_LATENCY', '0')
  window.localStorage.clear()
  Object.defineProperty(window, 'scrollTo', { value: vi.fn(), writable: true })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('resep saya', () => {
  it('menampilkan empty state dengan tautan berbagi resep', async () => {
    seedSession('user-pembaca-1')
    renderAt('/profil/resep')

    expect(await screen.findByRole('heading', { level: 1, name: 'Resep saya' })).toBeVisible()
    expect(await screen.findByText('Belum ada resep')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Mulai bagikan resep' })).toHaveAttribute(
      'href',
      '/bagikan',
    )
  })

  it('menghapus resep dari daftar, publik, dan resep tersimpan setelah konfirmasi', async () => {
    const recipe = await createRecipe('user-dapur', 'Resep Uji Hapus')
    await repositories.recipes.save('user-dapur', recipe.id)
    seedSession('user-dapur')
    const user = userEvent.setup()
    renderAt('/profil/resep')

    const heading = await screen.findByRole('heading', { level: 3, name: 'Resep Uji Hapus' })
    const item = heading.closest('li')
    expect(item).not.toBeNull()

    await user.click(within(item as HTMLElement).getByRole('button', { name: 'Hapus' }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/tidak bisa dibatalkan/)).toBeVisible()
    await user.click(within(dialog).getByRole('button', { name: 'Hapus resep' }))

    await waitFor(() =>
      expect(screen.queryByRole('heading', { level: 3, name: 'Resep Uji Hapus' })).toBeNull(),
    )
    expect(await screen.findByText('Resep dihapus')).toBeVisible()
    expect(await repositories.recipes.getBySlug(recipe.slug)).toBeNull()

    const publicList = await repositories.recipes.list({ q: 'Resep Uji Hapus', status: 'active' })
    expect(publicList.items).toHaveLength(0)
    expect(await repositories.recipes.listSaved('user-dapur')).not.toContainEqual(
      expect.objectContaining({ id: recipe.id }),
    )
  })

  it('membatalkan dialog hapus tanpa menghilangkan resep', async () => {
    const recipe = await createRecipe('user-dapur', 'Resep Uji Batal')
    seedSession('user-dapur')
    const user = userEvent.setup()
    renderAt('/profil/resep')

    const heading = await screen.findByRole('heading', { level: 3, name: 'Resep Uji Batal' })
    const item = heading.closest('li') as HTMLElement
    await user.click(within(item).getByRole('button', { name: 'Hapus' }))

    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Batal' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(screen.getByRole('heading', { level: 3, name: 'Resep Uji Batal' })).toBeVisible()
    expect(await repositories.recipes.getBySlug(recipe.slug)).not.toBeNull()
  })
})

describe('resep disimpan', () => {
  it('menampilkan empty state dengan tautan jelajah resep', async () => {
    seedSession('user-pembaca-1')
    renderAt('/profil/disimpan')

    expect(await screen.findByRole('heading', { level: 1, name: 'Resep disimpan' })).toBeVisible()
    expect(await screen.findByText('Belum ada resep tersimpan')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Jelajahi resep' })).toHaveAttribute('href', '/resep')
  })

  it('melepas simpan langsung memperbarui daftar dan sinkron dengan repository', async () => {
    await repositories.recipes.save('user-pembaca-1', 'recipe-soto-ayam-kampung')
    await repositories.recipes.save('user-pembaca-1', 'recipe-rendang-daging-sapi')
    seedSession('user-pembaca-1')
    const user = userEvent.setup()
    renderAt('/profil/disimpan')

    const soto = await screen.findByRole('heading', {
      level: 3,
      name: 'Soto Ayam Kampung',
    })
    expect(screen.getByRole('heading', { level: 3, name: 'Rendang Daging Sapi' })).toBeVisible()

    const item = soto.closest('li') as HTMLElement
    await user.click(within(item).getByRole('button', { name: 'Lepas simpan' }))

    await waitFor(() =>
      expect(screen.queryByRole('heading', { level: 3, name: 'Soto Ayam Kampung' })).toBeNull(),
    )
    expect(await screen.findByText('Resep dilepas')).toBeVisible()

    const saved = await repositories.recipes.listSaved('user-pembaca-1')
    expect(saved.map((recipe) => recipe.id)).toEqual(['recipe-rendang-daging-sapi'])

    const rendang = screen.getByRole('heading', { level: 3, name: 'Rendang Daging Sapi' })
    await user.click(
      within(rendang.closest('li') as HTMLElement).getByRole('button', { name: 'Lepas simpan' }),
    )

    expect(await screen.findByText('Belum ada resep tersimpan')).toBeVisible()
    expect(await repositories.recipes.listSaved('user-pembaca-1')).toEqual([])
  })
})
