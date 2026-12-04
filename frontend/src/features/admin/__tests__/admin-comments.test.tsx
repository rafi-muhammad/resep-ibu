import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { AppProviders } from '@/app/providers'
import { routes } from '@/app/router'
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

describe('moderasi komentar admin', () => {
  it('menampilkan seluruh komentar termasuk yang tersembunyi', async () => {
    seedSession('user-admin')
    renderAt('/admin/komentar')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Moderasi komentar' }),
    ).toBeVisible()

    expect(await screen.findByText(/Komentar contoh yang disembunyikan/)).toBeVisible()
    expect(screen.getByText('8 komentar')).toBeVisible()
  })

  it('menyembunyikan dan menampilkan kembali komentar', async () => {
    const user = userEvent.setup()
    seedSession('user-admin')
    renderAt('/admin/komentar')

    const body = await screen.findByText(/Rendangnya kaya rempah/, undefined, { timeout: 5000 })
    const card = body.closest('li')
    expect(card).not.toBeNull()

    await user.click(screen.getAllByRole('button', { name: 'Sembunyikan' })[0]!)

    expect(await screen.findByText('Komentar disembunyikan.')).toBeVisible()
    expect(screen.getAllByRole('button', { name: 'Tampilkan' }).length).toBeGreaterThan(0)
  })

  it('menghapus komentar setelah konfirmasi', async () => {
    const user = userEvent.setup()
    seedSession('user-admin')
    renderAt('/admin/komentar')

    const body = await screen.findByText(/Rendangnya kaya rempah/, undefined, { timeout: 5000 })
    const card = body.closest('li')
    expect(card).not.toBeNull()

    await user.click(screen.getAllByRole('button', { name: 'Hapus' })[0]!)
    expect(await screen.findByRole('dialog')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Hapus komentar' }))

    expect(await screen.findByText('Komentar dihapus.')).toBeVisible()
    await waitFor(() => {
      expect(screen.queryByText(/Rendangnya kaya rempah/)).toBeNull()
    })
  })
})
