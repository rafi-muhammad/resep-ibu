import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { ADMIN, login } from './support'

/** Halaman utama yang wajib bebas temuan axe kritis dan serius. */
const PUBLIC_PAGES = [
  { name: 'beranda', path: '/', heading: /Resep rumahan/ },
  { name: 'daftar resep', path: '/resep', heading: /Semua resep/ },
  { name: 'detail resep', path: '/resep/rendang-daging-sapi', heading: /Rendang Daging Sapi/ },
  { name: 'login', path: '/masuk', heading: /^Masuk$/ },
] as const

async function analyze(page: Page) {
  return new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
}

function seriousViolations(results: Awaited<ReturnType<typeof analyze>>) {
  return results.violations
    .filter((violation) => violation.impact === 'critical' || violation.impact === 'serious')
    .map(
      (violation) =>
        `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`,
    )
}

test.describe('Audit axe halaman utama', () => {
  for (const target of PUBLIC_PAGES) {
    test(`${target.name} bebas pelanggaran kritis dan serius`, async ({ page }) => {
      await page.goto(target.path)
      await expect(page.getByRole('heading', { level: 1, name: target.heading })).toBeVisible()

      const violations = seriousViolations(await analyze(page))
      expect(violations, violations.join('\n')).toEqual([])
    })
  }

  test('admin bebas pelanggaran kritis dan serius', async ({ page }) => {
    await login(page, ADMIN)

    await page.goto('/admin')
    await expect(page.getByRole('heading', { level: 1, name: 'Dasbor' })).toBeVisible()

    const violations = seriousViolations(await analyze(page))
    expect(violations, violations.join('\n')).toEqual([])
  })
})
