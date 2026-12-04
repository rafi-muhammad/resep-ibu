import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ApiError } from '../errors'
import { createHttpRepositories } from '../http'

type FetchMock = ReturnType<typeof vi.fn>

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  })
}

function useFetch(
  handler: (url: string, init?: RequestInit) => Response | Promise<Response>,
): FetchMock {
  const mock = vi.fn((input: RequestInfo | URL, init?: RequestInit) =>
    Promise.resolve(handler(String(input), init)),
  )
  vi.stubGlobal('fetch', mock)
  return mock
}

describe('HTTP repository adapter', () => {
  beforeEach(() => {
    document.cookie = 'XSRF-TOKEN=token-uji'
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    document.cookie = 'XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT'
  })

  it('maps HTML 502 responses to a safe server error', async () => {
    useFetch(
      () =>
        new Response('<html>bad gateway</html>', {
          status: 502,
          headers: { 'content-type': 'text/html' },
        }),
    )

    await expect(createHttpRepositories().recipes.list()).rejects.toMatchObject({
      code: 'SERVER',
      status: 502,
    })
  })

  it('reads Retry-After on 429 without auto retrying', async () => {
    const fetchMock = useFetch(() =>
      jsonResponse({ message: 'Too Many Attempts.' }, 429, { 'retry-after': '30' }),
    )

    await expect(createHttpRepositories().recipes.list()).rejects.toMatchObject({
      code: 'RATE_LIMIT',
      status: 429,
      retryAfter: 30,
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('flattens validation errors into fields', async () => {
    useFetch(() =>
      jsonResponse(
        {
          message: 'Data tidak valid.',
          errors: { title: ['Judul wajib diisi.'], 'ingredients.0.items.1': ['Bahan wajib.'] },
        },
        422,
      ),
    )

    try {
      await createHttpRepositories().recipes.create(
        {
          title: '',
          excerpt: '',
          story: '',
          categoryId: '1',
          prepMinutes: 1,
          cookMinutes: 1,
          servings: 1,
          difficulty: 'mudah',
          ingredients: [],
          steps: [],
        },
        '',
      )
      throw new Error('seharusnya gagal')
    } catch (cause) {
      expect(cause).toBeInstanceOf(ApiError)
      expect(cause).toMatchObject({
        code: 'VALIDATION',
        status: 422,
        fields: { title: 'Judul wajib diisi.', 'ingredients.0.items.1': 'Bahan wajib.' },
      })
    }
  })

  it('returns null for not found detail and unauthenticated session', async () => {
    useFetch(() => jsonResponse({ message: 'Data yang diminta tidak ditemukan.' }, 404))
    await expect(createHttpRepositories().recipes.getBySlug('tidak-ada')).resolves.toBeNull()

    useFetch(() => jsonResponse({ message: 'Unauthenticated.' }, 401))
    await expect(createHttpRepositories().auth.getSession()).resolves.toBeNull()
  })

  it('keeps the session error when /auth/me fails with a server error', async () => {
    useFetch(() => jsonResponse({ message: 'Terjadi kesalahan pada server.' }, 500))

    await expect(createHttpRepositories().auth.getSession()).rejects.toMatchObject({
      code: 'SERVER',
    })
  })

  it('aggregates every page for array returning methods', async () => {
    const fetchMock = useFetch((url) => {
      const page = new URL(url, 'http://localhost').searchParams.get('page')

      return page === '2'
        ? jsonResponse({
            data: [{ id: '2', name: 'Kedua' }],
            meta: { page: 2, perPage: 100, total: 2, totalPages: 2 },
          })
        : jsonResponse({
            data: [{ id: '1', name: 'Pertama' }],
            meta: { page: 1, perPage: 100, total: 2, totalPages: 2 },
          })
    })

    const categories = await createHttpRepositories().categories.list({ scope: 'admin' })

    expect(categories.map((category) => category.id)).toEqual(['1', '2'])
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('page=2'))).toBe(true)
  })

  it('normalizes recipe rating numbers and uses the admin scope', async () => {
    const fetchMock = useFetch(() =>
      jsonResponse({
        data: [{ id: '1', title: 'Resep', rating: '4.5', ratingCount: '2' }],
        meta: { page: 1, perPage: 25, total: 1, totalPages: 1 },
      }),
    )

    const result = await createHttpRepositories().recipes.list({ scope: 'admin', status: 'draft' })

    expect(result.items[0]).toMatchObject({ rating: 4.5, ratingCount: 2 })
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('/admin/recipes')
  })

  it('sends avatar data URLs as multipart with method spoofing', async () => {
    const fetchMock = useFetch(() =>
      jsonResponse({ data: { id: '1', name: 'Pengguna' }, meta: {} }),
    )

    await createHttpRepositories().auth.updateProfile({
      name: 'Pengguna',
      avatar: 'data:image/png;base64,iVBORw0KGgo=',
    })

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('csrf-cookie')

    const init = fetchMock.mock.calls[1]?.[1] as RequestInit
    expect(init.method).toBe('POST')
    expect(init.body).toBeInstanceOf(FormData)
    const form = init.body as FormData
    expect(form.get('_method')).toBe('PATCH')
    expect(form.get('name')).toBe('Pengguna')
    expect(form.get('avatar')).toBeInstanceOf(Blob)
  })
})
