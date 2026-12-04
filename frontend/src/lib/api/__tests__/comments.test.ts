import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { DEMO_PASSWORD, createMockRepositories } from '@/lib/api/mock'
import { createDemoStore } from '@/lib/api/mock/store'

function setup() {
  const store = createDemoStore(null)
  return { store, repositories: createMockRepositories(store) }
}

async function login(role: 'pembaca1' | 'admin' | 'dapur') {
  const { repositories } = setup()
  const email = {
    pembaca1: 'pembaca1@resepibu.test',
    admin: 'admin@resepibu.test',
    dapur: 'dapur@resepibu.test',
  }[role]

  const user = await repositories.auth.login(email, DEMO_PASSWORD)
  return { repositories, user }
}

beforeAll(() => {
  vi.stubEnv('VITE_MOCK_LATENCY', '0')
})

afterAll(() => {
  vi.unstubAllEnvs()
})

describe('komentar demo', () => {
  it('menyediakan delapan komentar, satu di antaranya tersembunyi', async () => {
    const { repositories } = setup()

    const visible = await repositories.comments.list('rendang-daging-sapi', 1, 5)
    const all = await repositories.comments.listForAdmin({ status: 'all' })

    expect(all.total).toBe(8)
    expect(all.items.filter((comment) => comment.status === 'hidden')).toHaveLength(1)
    expect(visible.total).toBe(2)
    expect(visible.items.every((comment) => comment.status === 'visible')).toBe(true)
  })

  it('membatasi lima komentar per halaman dan mengurutkan terbaru dulu', async () => {
    const { repositories } = await login('pembaca1')

    for (const body of ['Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam']) {
      await repositories.comments.create('rendang-daging-sapi', `Komentar ${body} untuk uji.`)
    }

    const first = await repositories.comments.list('rendang-daging-sapi', 1, 5)
    const second = await repositories.comments.list('rendang-daging-sapi', 2, 5)

    expect(first.total).toBe(8)
    expect(first.items).toHaveLength(5)
    expect(second.items).toHaveLength(3)
    expect((first.items[0]?.createdAt ?? '') >= (first.items[1]?.createdAt ?? '')).toBe(true)
    expect(first.items[0]?.id).not.toBe(second.items[0]?.id)
  })

  it('menolak komentar dari tamu dan resep yang tidak ada', async () => {
    const { repositories } = setup()

    await expect(repositories.comments.create('rendang-daging-sapi', 'Halo')).rejects.toMatchObject(
      {
        code: 'UNAUTHORIZED',
      },
    )

    const { repositories: authed } = await login('pembaca1')

    await expect(authed.comments.create('resep-hantu', 'Halo')).rejects.toMatchObject({
      code: 'NOT_FOUND',
    })
  })

  it('memvalidasi panjang komentar dan memangkas spasi', async () => {
    const { repositories } = await login('pembaca1')

    for (const body of ['', '  ab  ', 'a'.repeat(1001)]) {
      await expect(repositories.comments.create('rendang-daging-sapi', body)).rejects.toMatchObject(
        {
          code: 'VALIDATION',
        },
      )
    }

    const comment = await repositories.comments.create(
      'rendang-daging-sapi',
      '  Enak sekali, bumbunya meresap.  ',
    )

    expect(comment.body).toBe('Enak sekali, bumbunya meresap.')
    expect(comment.author.name).toBe('Pembaca Satu')
  })

  it('hanya penulis atau admin yang dapat mengubah dan menghapus', async () => {
    const { repositories } = setup()
    const reader = await repositories.auth.login('pembaca1@resepibu.test', DEMO_PASSWORD)
    const created = await repositories.comments.create(
      'rendang-daging-sapi',
      'Komentar untuk diuji.',
    )

    await repositories.auth.login('dapur@resepibu.test', DEMO_PASSWORD)
    await expect(
      repositories.comments.update(created.id, 'Diubah orang lain'),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' })

    await repositories.auth.login('pembaca1@resepibu.test', DEMO_PASSWORD)
    const updated = await repositories.comments.update(created.id, 'Sudah saya perbarui.')
    expect(updated.body).toBe('Sudah saya perbarui.')
    expect(updated.authorId).toBe(reader.id)

    await repositories.auth.login('admin@resepibu.test', DEMO_PASSWORD)
    await repositories.comments.remove(created.id)

    const remaining = await repositories.comments.list('rendang-daging-sapi')
    expect(remaining.items.some((comment) => comment.id === created.id)).toBe(false)
  })

  it('admin dapat menyembunyikan komentar sehingga hilang dari publik', async () => {
    const { repositories: admin } = await login('admin')
    const list = await admin.comments.listForAdmin({ status: 'visible', perPage: 50 })
    const target = list.items[0]
    expect(target).toBeDefined()

    const hidden = await admin.comments.setStatus(target!.id, 'hidden')
    expect(hidden.status).toBe('hidden')

    const publicList = await admin.comments.list(
      target!.recipe?.slug ?? 'rendang-daging-sapi',
      1,
      50,
    )
    expect(publicList.items.some((comment) => comment.id === target!.id)).toBe(false)
  })
})

describe('rating demo', () => {
  it('menolak tamu dan penulis resep', async () => {
    const { repositories } = setup()

    await expect(repositories.recipes.rate('rendang-daging-sapi', 5)).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
    })

    const { repositories: author } = await login('dapur')

    await expect(author.recipes.rate('rendang-daging-sapi', 5)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    })
  })

  it('menyimpan satu rating per pengguna dan memperbarui agregat', async () => {
    const { repositories } = await login('pembaca1')
    const before = await repositories.recipes.getBySlug('rendang-daging-sapi')
    expect(before).not.toBeNull()

    const rated = await repositories.recipes.rate('rendang-daging-sapi', 5)
    expect(rated.viewerRating).toBe(5)
    expect(rated.ratingCount).toBe((before?.ratingCount ?? 0) + 1)

    const updated = await repositories.recipes.rate('rendang-daging-sapi', 3)
    expect(updated.viewerRating).toBe(3)
    expect(updated.ratingCount).toBe(rated.ratingCount)

    const detail = await repositories.recipes.getBySlug('rendang-daging-sapi')
    expect(detail?.viewerRating).toBe(3)
  })

  it('menghapus rating dan mengembalikan agregat', async () => {
    const { repositories } = await login('pembaca1')
    const before = await repositories.recipes.getBySlug('rendang-daging-sapi')
    await repositories.recipes.rate('rendang-daging-sapi', 4)

    const removed = await repositories.recipes.removeRating('rendang-daging-sapi')

    expect(removed.viewerRating).toBeNull()
    expect(removed.ratingCount).toBe(before?.ratingCount ?? 0)
    expect(removed.rating).toBe(before?.rating ?? 0)
  })
})
