import { expect, test } from '@playwright/test'

import { ADMIN, login, READER } from './support'

/**
 * Uji integrasi nyata frontend ↔ backend Laravel.
 *
 * Jalankan dengan backend aktif di :8000 dan database demo yang sudah
 * di-seed (`php artisan migrate:fresh --seed`), lalu:
 *
 *   VITE_USE_MOCK=false CI=1 npx playwright test e2e/backend-integration.spec.ts
 *
 * Suite ini di-skip otomatis saat frontend berjalan dengan mock (default
 * `npm run test:e2e` di CI), karena assertion-nya memakai data hasil seeder
 * MySQL yang tidak tersedia di mode mock. Test berjalan serial karena
 * memakai satu database bersama.
 */
const usesRealBackend = process.env.VITE_USE_MOCK === 'false'

test.describe.serial('Integrasi backend Laravel', () => {
  test.skip(!usesRealBackend, 'Butuh backend Laravel aktif dan VITE_USE_MOCK=false')

  test('katalog publik dimuat dari database', async ({ page }) => {
    await page.goto('/resep')

    await expect(page.getByRole('heading', { level: 1, name: 'Semua resep' })).toBeVisible()
    await expect(page.getByRole('link', { name: /Rendang Daging Sapi/ }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: /Es Jeruk Peras/ }).first()).toBeVisible()
  })

  test('pencarian multi-field menemukan kata pada bahan', async ({ page }) => {
    await page.goto('/resep')

    await page
      .getByPlaceholder('Cari judul atau bahan masakan (ayam, tahu, tempe)…')
      .fill('mentega')
    await page.getByRole('button', { name: 'Cari resep' }).click()

    await expect(page).toHaveURL(/q=mentega/)
    await expect(page.getByRole('link', { name: /Puding Roti Tawar/ }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: /Rendang Daging Sapi/ })).toHaveCount(0)
  })

  test('detail resep menampilkan agregat rating dari tabel ratings', async ({ page }) => {
    await page.goto('/resep/rendang-daging-sapi')

    await expect(page.getByRole('heading', { level: 1, name: 'Rendang Daging Sapi' })).toBeVisible()
    await expect(
      page.getByRole('img', { name: /Rating \d\.\d dari 5 berdasarkan 2 penilaian/ }).first(),
    ).toBeVisible()
  })

  test('login pembaca, simpan resep, lalu lepas simpanan', async ({ page }) => {
    await login(page, READER)
    await expect(page.getByRole('heading', { level: 1, name: 'Profil saya' })).toBeVisible()

    await page.goto('/resep/rawon-daging')
    const saveButton = page.getByRole('button', { name: 'Simpan resep', exact: true })
    const savedButton = page.getByRole('button', { name: 'Tersimpan', exact: true })

    await expect(saveButton.or(savedButton)).toBeVisible()

    if (await saveButton.isVisible()) {
      await saveButton.click()
    }
    await expect(savedButton).toBeVisible()

    await page.reload()
    await expect(savedButton).toBeVisible()

    await savedButton.click()
    await expect(saveButton).toBeVisible()
  })

  test('pembaca memberi, mengubah, dan menghapus rating', async ({ page }) => {
    await login(page, READER)
    await page.goto('/resep/soto-ayam-kampung')

    await page.getByRole('button', { name: 'Beri 5 bintang' }).click()
    await expect(page.getByText('Penilaian tersimpan.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Beri 5 bintang' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await page.reload()
    await expect(page.getByText(/Kamu memberi 5 dari 5 bintang/)).toBeVisible()

    await page.getByRole('button', { name: 'Beri 4 bintang' }).click()
    await expect(page.getByText(/Kamu memberi 4 dari 5 bintang/)).toBeVisible()

    await page.getByRole('button', { name: 'Hapus penilaian' }).click()
    await expect(page.getByText('Penilaian dihapus.')).toBeVisible()
  })

  test('pembaca menulis, mengubah, dan menghapus komentar', async ({ page }) => {
    await login(page, READER)
    await page.goto('/resep/soto-ayam-kampung')

    const unique = `Komentar integrasi ${Date.now()}`
    await page.getByLabel('Tulis komentar').fill(unique)
    await page.getByRole('button', { name: 'Kirim komentar' }).click()

    await expect(page.getByText(unique)).toBeVisible()

    const item = page.locator('li', { hasText: unique })
    await item.getByRole('button', { name: 'Ubah' }).click()
    const edited = `${unique} (diubah)`
    await item.getByLabel('Ubah isi komentar').fill(edited)
    await item.getByRole('button', { name: 'Simpan', exact: true }).click()
    await expect(page.getByText(edited)).toBeVisible()

    await page.locator('li', { hasText: edited }).getByRole('button', { name: 'Hapus' }).click()
    await page.getByRole('button', { name: 'Hapus komentar' }).click()
    await expect(page.getByText('Komentar dihapus.')).toBeVisible()
    await expect(page.getByText(edited)).toHaveCount(0)
  })

  test('admin menyembunyikan dan menampilkan kembali komentar', async ({ page }) => {
    await login(page, ADMIN)
    await page.goto('/admin/komentar')

    await expect(page.getByRole('heading', { level: 1, name: 'Moderasi komentar' })).toBeVisible()

    const target = page.locator('li', { hasText: 'Kuahnya segar dan tidak terlalu berat.' }).first()
    await expect(target).toBeVisible()

    await target.getByRole('button', { name: 'Sembunyikan' }).click()
    await expect(page.getByText('Komentar disembunyikan.')).toBeVisible()
    await expect(target.getByText('Disembunyikan')).toBeVisible()

    await target.getByRole('button', { name: 'Tampilkan' }).click()
    await expect(page.getByText('Komentar ditampilkan kembali.')).toBeVisible()
    await expect(target.getByText('Tampil')).toBeVisible()
  })

  test('admin melihat dasbor dengan angka dari database', async ({ page }) => {
    await login(page, ADMIN)
    await page.goto('/admin')

    await expect(page.getByRole('heading', { level: 1, name: 'Dasbor' })).toBeVisible()
    await expect(page.getByText('Resep', { exact: true }).first()).toBeVisible()
  })

  test('formulir kontak menyimpan pesan ke backend', async ({ page }) => {
    await page.goto('/kontak')

    await page.getByRole('textbox', { name: 'Nama', exact: true }).fill('Penguji Integrasi')
    await page.getByRole('textbox', { name: 'Email', exact: true }).fill('uji@example.com')
    await page
      .getByRole('combobox', { name: 'Topik pesan', exact: true })
      .selectOption('pertanyaan-resep')
    await page.getByRole('textbox', { name: 'Subjek', exact: true }).fill('Uji integrasi backend')
    await page
      .getByRole('textbox', { name: 'Pesan', exact: true })
      .fill('Pesan ini dibuat oleh test integrasi untuk memastikan API kontak menerima topik.')
    await page.getByRole('checkbox', { name: /Saya setuju pesan ini disimpan/ }).check()
    await page.getByRole('button', { name: 'Kirim pesan' }).click()

    await expect(page.getByText(/Pesan terkirim/)).toBeVisible()
  })

  test('error 500 server tampil sebagai state error yang aman', async ({ page }) => {
    await page.route('**/api/v1/recipes?**', (route) =>
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Terjadi kesalahan pada server.' }),
      }),
    )

    await page.goto('/resep')

    await expect(page.getByRole('heading', { name: 'Resep gagal dimuat' })).toBeVisible()
    await expect(page.getByText(/Coba lagi|Muat ulang/).first()).toBeVisible()
  })

  test('detail resep yang tidak ada menampilkan halaman 404', async ({ page }) => {
    await page.goto('/resep/tidak-ada-sama-sekali')

    await expect(page.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeVisible()
  })
})
