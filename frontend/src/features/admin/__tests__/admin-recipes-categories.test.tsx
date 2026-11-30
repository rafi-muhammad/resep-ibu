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

beforeEach(() => {
  vi.stubEnv('VITE_MOCK_LATENCY', '0')
  window.localStorage.clear()
  Object.defineProperty(window, 'scrollTo', { value: vi.fn(), writable: true })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('admin kelola resep', () => {
  it('memfilter resep berdasarkan kata kunci, status, dan kategori', async () => {
    seedSession('user-admin')
    const user = userEvent.setup()
    renderAt('/admin/resep')

    expect(await screen.findByRole('heading', { level: 1, name: 'Kelola resep' })).toBeVisible()
    expect(await screen.findByText('24 dari 24 resep')).toBeVisible()

    await user.type(screen.getByLabelText('Cari resep'), 'rendang')
    expect(await screen.findByText('1 dari 24 resep')).toBeVisible()
    expect(within(screen.getByRole('table')).getByText('Rendang Daging Sapi')).toBeVisible()

    await user.clear(screen.getByLabelText('Cari resep'))
    await user.selectOptions(screen.getByLabelText('Status resep'), 'draft')
    expect(await screen.findByText('0 dari 24 resep')).toBeVisible()

    await user.selectOptions(screen.getByLabelText('Status resep'), 'all')
    const expectedMinuman = (await repositories.recipes.list({ category: 'minuman', perPage: 200 }))
      .total
    await user.selectOptions(screen.getByLabelText('Kategori'), 'category-minuman')
    expect(await screen.findByText(`${expectedMinuman} dari 24 resep`)).toBeVisible()
  })

  it('mengubah status lewat konfirmasi dan menyinkronkan daftar publik', async () => {
    seedSession('user-admin')
    const user = userEvent.setup()
    renderAt('/admin/resep')

    const table = await screen.findByRole('table')
    const row = within(table).getByText('Soto Ayam Kampung').closest('tr')
    expect(row).not.toBeNull()
    await user.click(within(row as HTMLElement).getByRole('button', { name: 'Ubah status' }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/tidak tampil di daftar publik/)).toBeVisible()
    await user.selectOptions(within(dialog).getByLabelText('Status baru'), 'inactive')
    await user.click(within(dialog).getByRole('button', { name: 'Simpan status' }))

    expect(await screen.findByText('Status resep diperbarui')).toBeVisible()
    await waitFor(async () =>
      expect((await repositories.recipes.getBySlug('soto-ayam-kampung'))?.status).toBe('inactive'),
    )

    const publicList = await repositories.recipes.list({ q: 'Soto Ayam Kampung', status: 'active' })
    expect(publicList.items).toHaveLength(0)
  })

  it('menghapus resep setelah konfirmasi dan menghilangkannya dari publik', async () => {
    seedSession('user-admin')
    const user = userEvent.setup()
    renderAt('/admin/resep')

    const table = await screen.findByRole('table')
    const row = within(table).getByText('Es Jeruk Peras').closest('tr')
    await user.click(within(row as HTMLElement).getByRole('button', { name: 'Hapus' }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/tidak bisa dibatalkan/)).toBeVisible()
    await user.click(within(dialog).getByRole('button', { name: 'Hapus resep' }))

    expect(await screen.findByText('Resep dihapus')).toBeVisible()
    expect(await repositories.recipes.getBySlug('es-jeruk-peras')).toBeNull()
    expect(within(table).queryByText('Es Jeruk Peras')).toBeNull()
  })
})

describe('admin kelola kategori', () => {
  it('menambah kategori dengan slug unik dan menolak nama duplikat', async () => {
    seedSession('user-admin')
    const user = userEvent.setup()
    renderAt('/admin/kategori')

    expect(await screen.findByRole('heading', { level: 1, name: 'Kelola kategori' })).toBeVisible()
    await user.click(await screen.findByRole('button', { name: 'Tambah kategori' }))

    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText(/^Nama kategori/), 'Kue Kering')
    await user.type(
      within(dialog).getByLabelText(/^Deskripsi/),
      'Aneka kue kering untuk sajian hari raya.',
    )
    await user.click(within(dialog).getByRole('button', { name: 'Simpan kategori' }))

    expect(await screen.findByText('Kategori ditambahkan')).toBeVisible()
    const table = screen.getByRole('table')
    expect(within(table).getByText('Kue Kering')).toBeVisible()
    expect(within(table).getByText('/kue-kering')).toBeVisible()

    const created = (await repositories.categories.list()).find(
      (category) => category.name === 'Kue Kering',
    )
    expect(created?.slug).toBe('kue-kering')

    await user.click(screen.getByRole('button', { name: 'Tambah kategori' }))
    const secondDialog = await screen.findByRole('dialog')
    await user.type(within(secondDialog).getByLabelText(/^Nama kategori/), 'kue kering')
    await user.type(
      within(secondDialog).getByLabelText(/^Deskripsi/),
      'Nama ini sengaja sama untuk menguji konflik.',
    )
    await user.click(within(secondDialog).getByRole('button', { name: 'Simpan kategori' }))

    expect(await within(secondDialog).findByText('Nama kategori sudah dipakai.')).toBeVisible()
  })

  it('menjaga slug tetap unik saat dua nama menghasilkan slug yang sama', async () => {
    const first = await repositories.categories.create({
      name: 'Kue Kering',
      description: 'Kue kering untuk hari raya.',
    })
    const second = await repositories.categories.create({
      name: 'Kue-Kering!',
      description: 'Nama berbeda dengan slug yang sama.',
    })

    expect(first.slug).toBe('kue-kering')
    expect(second.slug).toBe('kue-kering-2')
  })

  it('tidak dapat menghapus kategori yang masih dipakai resep', async () => {
    seedSession('user-admin')
    const user = userEvent.setup()
    renderAt('/admin/kategori')

    const table = await screen.findByRole('table')
    const row = within(table).getByText('Minuman').closest('tr')
    expect(row).not.toBeNull()
    await user.click(within(row as HTMLElement).getByRole('button', { name: 'Hapus' }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/masih dipakai .* resep aktif/)).toBeVisible()
    await user.click(within(dialog).getByRole('button', { name: 'Hapus kategori' }))

    expect(await screen.findByText('Kategori gagal dihapus')).toBeVisible()
    expect(
      (await repositories.categories.list()).some((category) => category.slug === 'minuman'),
    ).toBe(true)
  })

  it('mengubah status kategori lewat konfirmasi', async () => {
    seedSession('user-admin')
    const user = userEvent.setup()
    renderAt('/admin/kategori')

    const table = await screen.findByRole('table')
    const row = within(table).getByText('Minuman').closest('tr')
    await user.click(within(row as HTMLElement).getByRole('button', { name: 'Nonaktifkan' }))

    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Nonaktifkan' }))

    expect(await screen.findByText('Kategori dinonaktifkan')).toBeVisible()
    await waitFor(async () => {
      const items = await repositories.categories.list()
      expect(items.find((category) => category.slug === 'minuman')?.status).toBe('inactive')
    })
    expect(within(row as HTMLElement).getByText('Nonaktif')).toBeVisible()
  })

  it('mengedit dan menghapus kategori tanpa resep', async () => {
    const created = await repositories.categories.create({
      name: 'Kategori Uji',
      description: 'Kategori tanpa resep untuk pengujian hapus.',
    })
    seedSession('user-admin')
    const user = userEvent.setup()
    renderAt('/admin/kategori')

    const table = await screen.findByRole('table')
    const row = within(table).getByText('Kategori Uji').closest('tr')
    await user.click(within(row as HTMLElement).getByRole('button', { name: 'Edit' }))

    const formDialog = await screen.findByRole('dialog')
    const nameInput = within(formDialog).getByLabelText(/^Nama kategori/)
    await user.clear(nameInput)
    await user.type(nameInput, 'Kategori Uji Diubah')
    await user.click(within(formDialog).getByRole('button', { name: 'Simpan perubahan' }))

    expect(await screen.findByText('Kategori diperbarui')).toBeVisible()
    expect(within(table).getByText('Kategori Uji Diubah')).toBeVisible()

    const updatedRow = within(table).getByText('Kategori Uji Diubah').closest('tr')
    await user.click(within(updatedRow as HTMLElement).getByRole('button', { name: 'Hapus' }))
    const deleteDialog = await screen.findByRole('dialog')
    await user.click(within(deleteDialog).getByRole('button', { name: 'Hapus kategori' }))

    expect(await screen.findByText('Kategori dihapus')).toBeVisible()
    expect(await repositories.categories.getBySlug(created.slug)).toBeNull()
  })
})
