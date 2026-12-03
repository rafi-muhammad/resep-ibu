import { expect, test, type Locator, type Page } from '@playwright/test'

import { ADMIN, login } from './support'

const MAX_TABS = 120

/** Tekan Tab berulang sampai elemen target menerima fokus. */
async function tabTo(page: Page, target: Locator, maxTabs = MAX_TABS) {
  const element = target.first()

  for (let index = 0; index < maxTabs; index += 1) {
    await page.keyboard.press('Tab')
    const focused = await element
      .evaluate((node) => node === document.activeElement)
      .catch(() => false)
    if (focused) return
  }

  throw new Error(`Target tidak tercapai setelah ${maxTabs} kali Tab`)
}

test.describe('Navigasi keyboard', () => {
  test('skip link membawa fokus ke konten utama', async ({ page }) => {
    await page.goto('/')

    await page.keyboard.press('Tab')
    const skipLink = page.getByRole('link', { name: 'Lewati ke konten utama' })
    await expect(skipLink).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#main$/)
    await expect(page.locator('#main')).toBeFocused()
  })

  test('pencarian dan detail resep selesai tanpa mouse', async ({ page }) => {
    await page.goto('/resep')
    await expect(page.getByRole('heading', { level: 1, name: 'Semua resep' })).toBeVisible()

    const search = page.getByPlaceholder('Cari judul atau bahan masakan (ayam, tahu, tempe)…')
    await tabTo(page, search)
    await page.keyboard.type('Rendang Daging Sapi')
    await page.keyboard.press('Enter')

    const card = page.getByRole('link', { name: /Rendang Daging Sapi/ }).first()
    await expect(card).toBeVisible()
    await tabTo(page, card)
    await page.keyboard.press('Enter')

    await expect(page).toHaveURL(/\/resep\/rendang-daging-sapi$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Rendang Daging Sapi' })).toBeVisible()
  })

  test('login dapat diselesaikan dengan Enter', async ({ page }) => {
    await page.goto('/masuk')

    await tabTo(page, page.getByRole('textbox', { name: 'Email', exact: true }))
    await page.keyboard.type('pembaca1@resepibu.test')
    await page.keyboard.press('Tab')
    await page.keyboard.type('resepibu123')
    await page.keyboard.press('Enter')

    await expect(page).toHaveURL(/\/profil$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Profil saya' })).toBeVisible()
  })

  test('dialog hapus admin fokus terjebak dan Escape mengembalikan fokus', async ({ page }) => {
    await login(page, ADMIN)
    await page.goto('/admin/resep')

    const search = page.getByPlaceholder('Cari judul atau ringkasan…')
    await tabTo(page, search)
    await page.keyboard.type('Es Jeruk Peras')

    const row = page.getByRole('row', { name: /Es Jeruk Peras/ })
    await expect(row).toBeVisible()

    const deleteButton = row.getByRole('button', { name: 'Hapus' })
    await tabTo(page, deleteButton)
    await page.keyboard.press('Enter')

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()

    for (let index = 0; index < 5; index += 1) {
      await page.keyboard.press('Tab')
      const insideDialog = await dialog.evaluate((node) => node.contains(document.activeElement))
      expect(insideDialog).toBe(true)
    }

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(deleteButton).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(dialog).toBeVisible()
    const confirm = page.getByRole('button', { name: 'Hapus resep' })
    await tabTo(page, confirm)
    await page.keyboard.press('Enter')

    await expect(page.getByRole('row', { name: /Es Jeruk Peras/ })).toHaveCount(0)
  })

  test('reduced motion menonaktifkan animasi dan transisi', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')

    const durations = await page.evaluate(() => {
      const element = document.querySelector('a, button')
      if (!element) return null
      const style = getComputedStyle(element)
      return { animation: style.animationDuration, transition: style.transitionDuration }
    })

    expect(durations).not.toBeNull()
    expect(Number.parseFloat(durations?.animation ?? '0')).toBeLessThan(0.01)
    expect(Number.parseFloat(durations?.transition ?? '0')).toBeLessThan(0.01)
  })
})
