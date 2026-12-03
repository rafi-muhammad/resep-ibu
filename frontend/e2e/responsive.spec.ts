import { expect, test, type Page } from '@playwright/test'

import { ADMIN, READER, login } from './support'

const WIDTHS = [390, 768, 1024, 1440] as const

const PUBLIC_PAGES = [
  { name: 'beranda', path: '/', heading: /Resep rumahan/ },
  { name: 'resep', path: '/resep', heading: /Semua resep/ },
  { name: 'detail-resep', path: '/resep/rendang-daging-sapi', heading: /Rendang Daging Sapi/ },
  { name: 'kategori', path: '/kategori', heading: /^Kategori$/ },
  { name: 'detail-kategori', path: '/kategori/minuman', heading: /^Minuman$/ },
  { name: 'tentang', path: '/tentang', heading: /Resep rumahan, warisan rasa/ },
  { name: 'kontak', path: '/kontak', heading: /Hubungi kami/ },
  { name: 'masuk', path: '/masuk', heading: /^Masuk$/ },
  { name: 'daftar', path: '/daftar', heading: /Daftar akun/ },
] as const

const ACCOUNT_PAGES = [
  { name: 'profil', path: '/profil', heading: /Profil saya/ },
  { name: 'resep-saya', path: '/profil/resep', heading: /Resep saya/ },
  { name: 'resep-disimpan', path: '/profil/disimpan', heading: /Resep disimpan/ },
  { name: 'bagikan', path: '/bagikan', heading: /Bagikan resep/ },
] as const

const ADMIN_PAGES = [
  { name: 'admin-dasbor', path: '/admin', heading: /^Dasbor$/ },
  { name: 'admin-resep', path: '/admin/resep', heading: /Kelola resep/ },
  { name: 'admin-kategori', path: '/admin/kategori', heading: /Kelola kategori/ },
  { name: 'admin-pengguna', path: '/admin/pengguna', heading: /Kelola pengguna/ },
  { name: 'admin-pesan', path: '/admin/pesan', heading: /Pesan masuk/ },
  { name: 'admin-tentang', path: '/admin/tentang', heading: /Konten tentang/ },
] as const

interface OverflowReport {
  scrollWidth: number
  clientWidth: number
  offenders: string[]
}

async function checkOverflow(page: Page): Promise<OverflowReport> {
  return page.evaluate(() => {
    const viewportWidth = window.innerWidth
    const offenders: string[] = []

    for (const element of document.body.querySelectorAll<HTMLElement>('*')) {
      const rect = element.getBoundingClientRect()
      if (rect.width === 0 && rect.height === 0) continue
      if (rect.right <= viewportWidth + 1 && rect.left >= -1) continue
      if (getComputedStyle(element).position === 'fixed') continue

      const label = `${element.tagName.toLowerCase()}.${String(element.className)
        .split(' ')
        .filter(Boolean)
        .slice(0, 3)
        .join('.')}`
      offenders.push(`${label} (${Math.round(rect.left)}–${Math.round(rect.right)})`)
    }

    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      offenders: offenders.slice(0, 6),
    }
  })
}

async function verifyPage(
  page: Page,
  width: number,
  target: { name: string; path: string; heading: RegExp },
) {
  await page.goto(target.path)
  await expect(page.getByRole('heading', { level: 1, name: target.heading })).toBeVisible()

  const report = await checkOverflow(page)
  expect(
    report.scrollWidth,
    `${target.path} overflow pada ${width}px: ${report.offenders.join(', ')}`,
  ).toBeLessThanOrEqual(report.clientWidth + 1)

  await page.screenshot({
    path: `test-results/responsive/${target.name}-${width}.png`,
    fullPage: true,
  })
}

for (const width of WIDTHS) {
  test.describe(`viewport ${width}px`, () => {
    test.use({ viewport: { width, height: 900 } })

    test('halaman publik tanpa overflow horizontal', async ({ page }) => {
      for (const target of PUBLIC_PAGES) {
        await verifyPage(page, width, target)
      }
    })

    test('halaman akun tanpa overflow horizontal', async ({ page }) => {
      await login(page, READER)
      for (const target of ACCOUNT_PAGES) {
        await verifyPage(page, width, target)
      }
    })

    test('halaman admin tanpa overflow horizontal', async ({ page }) => {
      await login(page, ADMIN)
      for (const target of ADMIN_PAGES) {
        await verifyPage(page, width, target)
      }
    })
  })
}
