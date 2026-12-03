import { expect, type Page } from '@playwright/test'

/** Akun demo dari fixture pengguna Phase 1. */
export const DEMO_PASSWORD = 'resepibu123'

export const READER = { email: 'pembaca1@resepibu.test', password: DEMO_PASSWORD }
export const ADMIN = { email: 'admin@resepibu.test', password: DEMO_PASSWORD }

/** Masuk lewat form login lalu pastikan redirect ke profil. */
export async function login(page: Page, account: { email: string; password: string }) {
  await page.goto('/masuk')
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill(account.email)
  await page.getByRole('textbox', { name: 'Kata sandi', exact: true }).fill(account.password)
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page).toHaveURL(/\/profil$/)
}
