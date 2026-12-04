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

describe('dasbor admin', () => {
  it('menampilkan angka ringkasan yang sesuai store dan lima pesan terbaru', async () => {
    seedSession('user-admin')
    renderAt('/admin')

    expect(await screen.findByRole('heading', { level: 1, name: 'Dasbor' })).toBeVisible()

    const stats = await screen.findByRole('region', { name: 'Statistik ringkasan' })
    expect(within(stats).getByText('Resep aktif')).toBeVisible()
    expect(within(stats).getByText('24 resep total')).toBeVisible()
    expect(within(stats).getByText('4 pengguna terdaftar')).toBeVisible()
    expect(within(stats).getByText('6 pesan masuk')).toBeVisible()
    const unreadLabel = within(stats).getByText('Pesan belum dibaca')
    expect(unreadLabel.parentElement?.parentElement?.textContent).toContain('3')

    const summary = await repositories.admin.getSummary()
    expect(summary).toMatchObject({
      recipes: 24,
      activeRecipes: 24,
      users: 4,
      activeUsers: 3,
      messages: 6,
      unreadMessages: 3,
    })

    const messages = await screen.findByRole('region', { name: 'Pesan terbaru' })
    expect(within(messages).getByText('Pertanyaan takaran santan')).toBeVisible()
    expect(within(messages).getAllByRole('listitem')).toHaveLength(5)

    const recipes = screen.getByRole('region', { name: 'Resep terbaru' })
    expect(within(recipes).getAllByRole('listitem')).toHaveLength(5)
  })

  it('mengalihkan pengguna biasa ke beranda', async () => {
    seedSession('user-pembaca-1')
    const router = renderAt('/admin')

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Resep rumahan, dari dapur kami ke dapur kamu',
      }),
    ).toBeVisible()
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(screen.queryByRole('heading', { level: 1, name: 'Dasbor' })).toBeNull()
  })
})

describe('kelola pengguna admin', () => {
  it('mencari pengguna dan memfilter status akun', async () => {
    seedSession('user-admin')
    const user = userEvent.setup()
    renderAt('/admin/pengguna')

    expect(await screen.findByRole('heading', { level: 1, name: 'Kelola pengguna' })).toBeVisible()
    expect(await screen.findByText('4 dari 4 pengguna')).toBeVisible()

    await user.type(screen.getByLabelText('Cari pengguna'), 'pembaca')
    expect(await screen.findByText('2 dari 4 pengguna')).toBeVisible()

    await user.clear(screen.getByLabelText('Cari pengguna'))
    await user.selectOptions(screen.getByLabelText('Status akun'), 'inactive')
    expect(await screen.findByText('1 dari 4 pengguna')).toBeVisible()
    const table = screen.getByRole('table')
    expect(within(table).getByText('Pembaca Dua')).toBeVisible()
    expect(within(table).queryByText('Pembaca Satu')).toBeNull()
  })

  it('menonaktifkan akun setelah konfirmasi dan menyinkronkan store', async () => {
    seedSession('user-admin')
    const user = userEvent.setup()
    renderAt('/admin/pengguna')

    const table = await screen.findByRole('table')
    const row = within(table).getByText('Pembaca Satu').closest('tr')
    expect(row).not.toBeNull()
    await user.click(within(row as HTMLElement).getByRole('button', { name: 'Nonaktifkan' }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/tidak akan bisa masuk/)).toBeVisible()
    await user.click(within(dialog).getByRole('button', { name: 'Nonaktifkan' }))

    expect(await screen.findByText('Akun dinonaktifkan')).toBeVisible()
    await waitFor(async () => {
      const users = await repositories.users.list()
      expect(users.find((candidate) => candidate.id === 'user-pembaca-1')?.status).toBe('inactive')
    })
    expect(within(row as HTMLElement).getByText('Nonaktif')).toBeVisible()
    expect(within(row as HTMLElement).getByRole('button', { name: 'Aktifkan' })).toBeVisible()
  })

  it('tidak mengizinkan admin menonaktifkan akunnya sendiri', async () => {
    seedSession('user-admin')
    renderAt('/admin/pengguna')

    const table = await screen.findByRole('table')
    const row = within(table).getByText('Admin Resep Ibu').closest('tr')
    expect(row).not.toBeNull()
    const toggle = within(row as HTMLElement).getByRole('button', { name: 'Nonaktifkan' })
    expect(toggle).toBeDisabled()
    expect(toggle).toHaveAttribute('title', 'Akun sendiri tidak dapat dinonaktifkan')
  })

  it('menampilkan detail pengguna tanpa data sensitif', async () => {
    seedSession('user-admin')
    const user = userEvent.setup()
    renderAt('/admin/pengguna')

    const table = await screen.findByRole('table')
    const row = within(table).getByText('Dapur Ibu').closest('tr')
    await user.click(within(row as HTMLElement).getByRole('button', { name: 'Detail' }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('dapur@resepibu.test')).toBeVisible()
    expect(within(dialog).getByText('Akun demo kontributor resep.')).toBeVisible()
    expect(within(dialog).queryByText(/password|kata sandi|hash/i)).toBeNull()
  })
})
