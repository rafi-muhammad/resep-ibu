import { expect, test } from '@playwright/test'

import { ADMIN, login, READER } from './support'

test.describe('Alur kritis Phase 1', () => {
  test('pencarian resep membuka detail yang benar', async ({ page }) => {
    await page.goto('/resep')
    await expect(page.getByRole('heading', { level: 1, name: 'Semua resep' })).toBeVisible()

    await page
      .getByPlaceholder('Cari judul atau bahan masakan (ayam, tahu, tempe)…')
      .fill('Rendang Daging Sapi')
    await page.getByRole('button', { name: 'Cari resep' }).click()

    await expect(page).toHaveURL(/q=Rendang/)
    const card = page.getByRole('link', { name: /Rendang Daging Sapi/ }).first()
    await expect(card).toBeVisible()
    await card.click()

    await expect(page).toHaveURL(/\/resep\/rendang-daging-sapi$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Rendang Daging Sapi' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Bahan-bahan' })).toBeVisible()
  })

  test('indeks kategori membuka detail kategori', async ({ page }) => {
    await page.goto('/kategori')
    await expect(page.getByRole('heading', { level: 1, name: 'Kategori' })).toBeVisible()

    await page
      .getByRole('main')
      .getByRole('link', { name: /Minuman/ })
      .first()
      .click()

    await expect(page).toHaveURL(/\/kategori\/minuman$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Minuman' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Resep di kategori ini' })).toBeVisible()
  })

  test('login pembaca mengarah ke profil', async ({ page }) => {
    await login(page, READER)
    await expect(page.getByRole('heading', { level: 1, name: 'Profil saya' })).toBeVisible()
  })

  test('pembaca dapat membagikan resep baru', async ({ page }) => {
    await login(page, READER)

    await page.goto('/bagikan')
    await expect(page.getByRole('heading', { level: 1, name: 'Bagikan resep' })).toBeVisible()

    const title = 'Sup Jagung E2E'
    await page.getByRole('textbox', { name: 'Judul resep', exact: true }).fill(title)
    await page
      .getByRole('textbox', { name: 'Ringkasan', exact: true })
      .fill('Sup jagung manis untuk uji alur kontribusi.')
    await page
      .getByRole('textbox', { name: 'Cerita resep', exact: true })
      .fill('Resep uji otomatis yang dibuat untuk memastikan alur bagikan resep berjalan.')
    await page
      .getByRole('combobox', { name: 'Kategori', exact: true })
      .selectOption({ label: 'Minuman' })

    await page.getByRole('textbox', { name: 'Bahan 1', exact: true }).fill('2 buah jagung manis')
    await page.getByRole('textbox', { name: 'Bahan 2', exact: true }).fill('500 ml air')
    await page.getByRole('textbox', { name: 'Bahan 3', exact: true }).fill('1 sdt garam')
    await page
      .getByRole('textbox', { name: 'Langkah 1', exact: true })
      .fill('Rebus jagung hingga matang.')
    await page
      .getByRole('textbox', { name: 'Langkah 2', exact: true })
      .fill('Tambahkan garam, lalu sajikan hangat.')

    await page.getByRole('button', { name: 'Bagikan resep' }).click()

    await expect(page).toHaveURL(/\/profil\/resep$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Resep saya' })).toBeVisible()
    await expect(page.getByText(title)).toBeVisible()
  })

  test('admin menghapus resep dan resep hilang dari publik', async ({ page }) => {
    await login(page, ADMIN)

    await page.goto('/admin/resep')
    await expect(page.getByRole('heading', { level: 1, name: 'Kelola resep' })).toBeVisible()

    const row = page.getByRole('row', { name: /Es Jeruk Peras/ })
    await expect(row).toBeVisible()
    await row.getByRole('button', { name: 'Hapus' }).click()

    await page.getByRole('button', { name: 'Hapus resep' }).click()
    await expect(page.getByRole('row', { name: /Es Jeruk Peras/ })).toHaveCount(0)

    await page.goto('/resep?q=Es%20Jeruk%20Peras')
    await expect(page.getByRole('heading', { name: 'Belum ada resep yang cocok' })).toBeVisible()
  })

  test('pesan kontak muncul di kotak masuk admin', async ({ page }) => {
    const subject = 'Uji kontak E2E'

    await page.goto('/kontak')
    await expect(page.getByRole('heading', { level: 1, name: 'Hubungi kami' })).toBeVisible()

    await page.getByRole('textbox', { name: 'Nama', exact: true }).fill('Pengunjung Uji')
    await page.getByRole('textbox', { name: 'Email', exact: true }).fill('pengunjung@resepibu.test')
    await page
      .getByRole('combobox', { name: 'Topik pesan', exact: true })
      .selectOption('pertanyaan-resep')
    await page.getByRole('textbox', { name: 'Subjek', exact: true }).fill(subject)
    await page
      .getByRole('textbox', { name: 'Pesan', exact: true })
      .fill(
        'Pesan ini dibuat otomatis untuk memastikan formulir kontak tersimpan di kotak masuk admin.',
      )
    await page.getByRole('checkbox', { name: /Saya setuju pesan ini disimpan/ }).check()
    await page.getByRole('button', { name: 'Kirim pesan' }).click()

    await expect(page.getByText('Pesan terkirim (demo)')).toBeVisible()

    await login(page, ADMIN)
    await page.goto('/admin/pesan')
    await expect(page.getByRole('heading', { level: 1, name: 'Pesan masuk' })).toBeVisible()
    await page.getByPlaceholder('Cari subjek, nama, atau isi pesan…').fill(subject)
    await expect(page.getByText(subject).first()).toBeVisible()
  })

  test('foto profil yang diunggah tampil di navbar', async ({ page }) => {
    await login(page, READER)

    await page.locator('#profile-avatar-upload').setInputFiles({
      name: 'avatar.png',
      mimeType: 'image/png',
      buffer: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=',
        'base64',
      ),
    })

    await expect(page.getByText('Memproses foto…')).toBeHidden()
    await page.getByRole('button', { name: 'Simpan perubahan' }).click()
    await expect(page.getByText('Profil diperbarui')).toBeVisible()

    const avatar = page.locator('header a[href="/profil"] img')
    await expect(avatar).toBeVisible()
    await expect(avatar).toHaveAttribute('src', /^data:image\/png;base64,/)
  })

  test('lencana pesan belum dibaca di sidebar admin ikut berubah', async ({ page }) => {
    await login(page, ADMIN)
    await page.goto('/admin')

    const pesanLink = page.locator('aside').getByRole('link', { name: /^Pesan/ })
    await expect(pesanLink).toContainText('3')

    await pesanLink.click()
    await expect(page.getByRole('heading', { level: 1, name: 'Pesan masuk' })).toBeVisible()

    await page.getByRole('button', { name: /Pertanyaan takaran santan/ }).click()
    await expect(pesanLink).toContainText('2')
  })
})
