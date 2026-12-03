import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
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

describe('admin pesan kontak', () => {
  it('menampilkan pesan dari form kontak dan menyimpan status baca setelah reload', async () => {
    const user = userEvent.setup()
    renderAt('/kontak')

    await screen.findByRole('heading', { level: 1, name: 'Hubungi kami' })
    await user.type(screen.getByLabelText(/^Nama/), 'Sari Penguji')
    await user.type(screen.getByLabelText(/^Email/), 'sari@contoh.com')
    await user.selectOptions(screen.getByLabelText(/^Topik pesan/), 'pertanyaan-resep')
    await user.type(screen.getByLabelText(/^Subjek/), 'Pertanyaan resep baru')
    await user.type(screen.getByLabelText(/^Pesan/), 'Apakah soto bisa disimpan semalaman?')
    await user.click(screen.getByRole('checkbox', { name: /Saya setuju/ }))
    await user.click(screen.getByRole('button', { name: 'Kirim pesan' }))

    expect(await screen.findByText('Pesan terkirim (demo)')).toBeVisible()
    cleanup()

    seedSession('user-admin')
    renderAt('/admin/pesan')

    expect(await screen.findByRole('heading', { level: 1, name: 'Pesan masuk' })).toBeVisible()
    const messageButton = await screen.findByRole('button', { name: /Pertanyaan resep baru/ })
    expect(within(messageButton).getByText('Belum dibaca')).toBeInTheDocument()

    await user.click(messageButton)

    const detail = await screen.findByRole('article', { name: 'Isi pesan' })
    expect(within(detail).getByText('Sudah dibaca')).toBeVisible()
    expect(within(detail).getByText('Apakah soto bisa disimpan semalaman?')).toBeVisible()

    await waitFor(async () => {
      const stored = await repositories.contact.list()
      expect(stored.find((message) => message.subject === 'Pertanyaan resep baru')?.read).toBe(true)
    })

    cleanup()
    renderAt('/admin/pesan')

    const reloadedButton = await screen.findByRole('button', { name: /Pertanyaan resep baru/ })
    expect(within(reloadedButton).queryByText('Belum dibaca')).toBeNull()
    await user.click(reloadedButton)
    const reloadedDetail = await screen.findByRole('article', { name: 'Isi pesan' })
    expect(within(reloadedDetail).getByText('Sudah dibaca')).toBeVisible()
  })

  it('memfilter pesan belum dibaca', async () => {
    seedSession('user-admin')
    const user = userEvent.setup()
    renderAt('/admin/pesan')

    expect(await screen.findByText('6 dari 6 pesan · 3 belum dibaca')).toBeVisible()
    await user.selectOptions(screen.getByLabelText('Status baca'), 'unread')

    expect(await screen.findByText('3 dari 6 pesan · 3 belum dibaca')).toBeVisible()
    const list = screen.getByRole('list', { name: 'Daftar pesan' })
    expect(within(list).queryByText('Foto resep tidak tampil')).toBeNull()
    expect(within(list).getByText('Pertanyaan takaran santan')).toBeVisible()
  })

  it('menghapus pesan setelah konfirmasi sehingga hilang dari store', async () => {
    seedSession('user-admin')
    const user = userEvent.setup()
    renderAt('/admin/pesan')

    await user.click(await screen.findByRole('button', { name: /Saran kategori/ }))
    await user.click(await screen.findByRole('button', { name: 'Hapus pesan' }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/tidak bisa dibatalkan/)).toBeVisible()
    await user.click(within(dialog).getByRole('button', { name: 'Hapus pesan' }))

    expect(await screen.findByText('Pesan dihapus')).toBeVisible()
    await waitFor(async () => {
      const stored = await repositories.contact.list()
      expect(stored.some((message) => message.subject === 'Saran kategori')).toBe(false)
    })
    expect(screen.queryByText('Saran kategori')).toBeNull()
  })
})

describe('admin konten tentang', () => {
  it('menolak konten wajib yang kosong tanpa menyimpan', async () => {
    seedSession('user-admin')
    const user = userEvent.setup()
    renderAt('/admin/tentang')

    expect(await screen.findByRole('heading', { level: 1, name: 'Konten tentang' })).toBeVisible()
    const title = await screen.findByLabelText(/^Judul halaman/)
    await user.clear(title)
    await user.click(screen.getByRole('button', { name: 'Simpan konten tentang' }))

    expect(await screen.findByText('Judul harus 3–80 karakter.')).toBeVisible()
    expect(title).toHaveFocus()
    expect((await repositories.content.getAbout()).title).toBe(
      'Resep rumahan, warisan rasa untuk keluarga tercinta.',
    )
  })

  it('menyimpan perubahan tentang dan menampilkannya di halaman publik', async () => {
    seedSession('user-admin')
    const user = userEvent.setup()
    renderAt('/admin/tentang')

    const title = await screen.findByLabelText(/^Judul halaman/)
    await user.clear(title)
    await user.type(title, 'Tentang Dapur Kami')

    const story = screen.getByLabelText(/^Cerita/)
    await user.clear(story)
    await user.type(
      story,
      'Dapur keluarga kami merawat resep dari generasi sebelumnya.{Enter}{Enter}Setiap catatan diuji ulang agar mudah diikuti.',
    )

    const firstValueTitle = screen.getAllByLabelText(/^Nama nilai/)[0] as HTMLElement
    await user.clear(firstValueTitle)
    await user.type(firstValueTitle, 'Sederhana')

    await user.click(screen.getByRole('button', { name: 'Simpan konten tentang' }))
    expect(await screen.findByText('Konten tentang disimpan')).toBeVisible()

    cleanup()
    renderAt('/tentang')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Tentang Dapur Kami' }),
    ).toBeVisible()
    expect(
      screen.getByText('Dapur keluarga kami merawat resep dari generasi sebelumnya.'),
    ).toBeVisible()
    expect(screen.getByText('Setiap catatan diuji ulang agar mudah diikuti.')).toBeVisible()
    expect(screen.getByRole('heading', { level: 3, name: 'Sederhana' })).toBeVisible()
  })

  it('menambah anggota tim dan menampilkannya di halaman tentang', async () => {
    seedSession('user-admin')
    const user = userEvent.setup()
    renderAt('/admin/tentang')

    await user.click(await screen.findByRole('button', { name: 'Tambah anggota' }))
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText(/^Nama/), 'Koki Uji Baru')
    await user.type(within(dialog).getByLabelText(/^Peran/), 'Penguji rasa')
    await user.type(within(dialog).getByLabelText(/^Bio/), 'Menguji rasa dan takaran masakan.')
    await user.click(within(dialog).getByRole('button', { name: 'Simpan anggota' }))

    expect(await screen.findByText('Anggota tim ditambahkan')).toBeVisible()
    const teamList = screen.getByRole('list', { name: 'Anggota tim' })
    expect(within(teamList).getByText('Koki Uji Baru')).toBeVisible()

    const stored = await repositories.content.listTeam()
    expect(stored.some((member) => member.name === 'Koki Uji Baru')).toBe(true)

    cleanup()
    renderAt('/tentang')

    expect(await screen.findByRole('heading', { level: 3, name: 'Koki Uji Baru' })).toBeVisible()
  })

  it('mengubah, mengurutkan, dan menghapus anggota tim', async () => {
    seedSession('user-admin')
    const user = userEvent.setup()
    renderAt('/admin/tentang')

    await user.click(await screen.findByRole('button', { name: 'Ubah Rafi Muhammad' }))
    const editDialog = await screen.findByRole('dialog')
    const role = within(editDialog).getByLabelText(/^Peran/)
    await user.clear(role)
    await user.type(role, 'Penyunting utama')
    await user.click(within(editDialog).getByRole('button', { name: 'Simpan perubahan' }))

    expect(await screen.findByText('Anggota tim diperbarui')).toBeVisible()
    await waitFor(async () => {
      const stored = await repositories.content.listTeam()
      expect(stored.find((member) => member.name === 'Rafi Muhammad')?.role).toBe(
        'Penyunting utama',
      )
    })

    await user.click(screen.getByRole('button', { name: 'Naikkan Ardar Azizah' }))
    expect(await screen.findByText('Urutan tim diperbarui')).toBeVisible()
    await waitFor(async () => {
      const stored = await repositories.content.listTeam()
      expect(stored[0]?.name).toBe('Ardar Azizah')
    })

    await user.click(screen.getByRole('button', { name: 'Hapus Muhammad Rahmad Jalaludin' }))
    const deleteDialog = await screen.findByRole('dialog')
    await user.click(within(deleteDialog).getByRole('button', { name: 'Hapus anggota' }))

    expect(await screen.findByText('Anggota tim dihapus')).toBeVisible()
    await waitFor(async () => {
      const stored = await repositories.content.listTeam()
      expect(stored.some((member) => member.name === 'Muhammad Rahmad Jalaludin')).toBe(false)
    })
  })
})
