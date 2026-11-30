import { render, screen, waitFor } from '@testing-library/react'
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

async function fillValidRecipe(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/^Judul resep/), 'Sup Jagung Rumahan')
  await user.type(
    screen.getByLabelText(/^Ringkasan/),
    'Sup jagung manis dengan telur dan daun bawang.',
  )
  await user.type(
    screen.getByLabelText(/^Cerita resep/),
    'Resep sederhana yang cocok untuk makan malam keluarga.',
  )
  await user.selectOptions(screen.getByLabelText(/^Kategori/), 'category-makanan-berkuah')

  await user.type(screen.getByLabelText(/^Bahan 1/), '2 buah jagung manis')
  await user.type(screen.getByLabelText(/^Bahan 2/), '1 butir telur')
  await user.type(screen.getByLabelText(/^Bahan 3/), '1 liter air kaldu')

  await user.type(screen.getByLabelText(/^Langkah 1/), 'Rebus jagung hingga empuk.')
  await user.type(screen.getByLabelText(/^Langkah 2/), 'Masukkan telur dan daun bawang.')
}

beforeEach(() => {
  vi.stubEnv('VITE_MOCK_LATENCY', '0')
  window.localStorage.clear()
  Object.defineProperty(window, 'scrollTo', { value: vi.fn(), writable: true })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('halaman bagikan resep', () => {
  it('mengarahkan tamu ke halaman masuk dengan returnTo', async () => {
    const router = renderAt('/bagikan')

    expect(await screen.findByRole('heading', { level: 1, name: 'Masuk' })).toBeVisible()
    await waitFor(() => expect(router.state.location.search).toContain('returnTo=%2Fbagikan'))
  })

  it('menambah dan menghapus bahan serta langkah', async () => {
    seedSession('user-pembaca-1')
    const user = userEvent.setup()
    renderAt('/bagikan')

    await screen.findByRole('heading', { level: 1, name: 'Bagikan resep' })

    expect(screen.getAllByLabelText(/^Bahan \d+/)).toHaveLength(3)
    expect(screen.getAllByLabelText(/^Langkah \d+/)).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: 'Tambah bahan' }))
    expect(screen.getAllByLabelText(/^Bahan \d+/)).toHaveLength(4)
    await user.click(screen.getByRole('button', { name: 'Hapus bahan 4' }))
    expect(screen.getAllByLabelText(/^Bahan \d+/)).toHaveLength(3)

    await user.click(screen.getByRole('button', { name: 'Tambah langkah' }))
    expect(screen.getAllByLabelText(/^Langkah \d+/)).toHaveLength(3)
    await user.click(screen.getByRole('button', { name: 'Hapus langkah 3' }))
    expect(screen.getAllByLabelText(/^Langkah \d+/)).toHaveLength(2)
  })

  it('mempertahankan isian dan fokus ke error pertama saat validasi gagal', async () => {
    seedSession('user-pembaca-1')
    const user = userEvent.setup()
    renderAt('/bagikan')

    await screen.findByRole('heading', { level: 1, name: 'Bagikan resep' })

    const title = screen.getByLabelText(/^Judul resep/)
    await user.type(title, 'Sup Jagung')
    await user.click(screen.getByRole('button', { name: 'Bagikan resep' }))

    expect(await screen.findByText('Ringkasan harus 10–200 karakter.')).toBeVisible()
    expect(screen.getByText('Cerita harus 20–1000 karakter.')).toBeVisible()
    expect(screen.getByText('Pilih kategori resep.')).toBeVisible()
    expect(screen.getByText('Isi minimal 3 bahan.')).toBeVisible()
    expect(screen.getByText('Isi minimal 2 langkah.')).toBeVisible()
    expect(title).toHaveValue('Sup Jagung')
    expect(screen.getByLabelText(/^Ringkasan/)).toHaveFocus()
  })

  it('menampilkan pratinjau foto lokal setelah memilih berkas', async () => {
    seedSession('user-pembaca-1')
    const user = userEvent.setup()
    renderAt('/bagikan')

    await screen.findByRole('heading', { level: 1, name: 'Bagikan resep' })
    expect(screen.getByAltText('Ilustrasi foto resep belum dipilih')).toBeVisible()

    const file = new File([new Uint8Array([1, 2, 3])], 'foto.png', { type: 'image/png' })
    await user.upload(screen.getByLabelText(/Pilih foto/), file)

    expect(await screen.findByAltText('Pratinjau foto resep')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Hapus foto' }))
    expect(screen.getByAltText('Ilustrasi foto resep belum dipilih')).toBeVisible()
  })

  it('menyimpan resep, mengarahkan ke resep saya, dan menampilkannya di publik', async () => {
    seedSession('user-pembaca-1')
    const user = userEvent.setup()
    const router = renderAt('/bagikan')

    await screen.findByRole('heading', { level: 1, name: 'Bagikan resep' })
    await fillValidRecipe(user)

    const file = new File([new Uint8Array([1, 2, 3])], 'foto.png', { type: 'image/png' })
    await user.upload(screen.getByLabelText(/Pilih foto/), file)
    expect(await screen.findByAltText('Pratinjau foto resep')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Bagikan resep' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/profil/resep'))
    expect(await screen.findByRole('heading', { level: 1, name: 'Resep saya' })).toBeVisible()
    expect(await screen.findByText('Resep dibagikan')).toBeVisible()

    expect(
      await screen.findByRole('heading', { level: 3, name: 'Sup Jagung Rumahan' }),
    ).toBeVisible()

    const saved = await repositories.recipes.listByAuthor('user-pembaca-1')
    expect(saved).toHaveLength(1)
    expect(saved[0]).toMatchObject({
      title: 'Sup Jagung Rumahan',
      status: 'active',
      authorId: 'user-pembaca-1',
      ingredients: [{ items: ['2 buah jagung manis', '1 butir telur', '1 liter air kaldu'] }],
      steps: ['Rebus jagung hingga empuk.', 'Masukkan telur dan daun bawang.'],
    })
    expect(saved[0]?.image).toMatch(/^data:image\/png;base64,/)

    const publicList = await repositories.recipes.list({
      q: 'Sup Jagung Rumahan',
      status: 'active',
    })
    expect(publicList.items.map((recipe) => recipe.title)).toContain('Sup Jagung Rumahan')

    const detail = await repositories.recipes.getBySlug(saved[0]!.slug)
    expect(detail?.title).toBe('Sup Jagung Rumahan')
  }, 40000)
})
