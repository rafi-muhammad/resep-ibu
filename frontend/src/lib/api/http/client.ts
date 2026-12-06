import { ApiError, type ApiErrorCode } from '../errors'

const env = import.meta.env as Record<string, string | undefined>

export const API_BASE_URL = (env.VITE_API_BASE_URL ?? '/api/v1').replace(/\/$/, '')
const CSRF_URL = env.VITE_CSRF_URL ?? '/sanctum/csrf-cookie'
const REQUEST_TIMEOUT_MS = 20000

export type QueryValue = string | number | boolean | undefined | null

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  query?: Record<string, QueryValue>
  signal?: AbortSignal
  /** Ambil cookie CSRF sebelum request yang mengubah state. */
  csrf?: boolean
  /** Ulangi sekali setelah menyegarkan cookie CSRF saat respons 419. */
  retryOnCsrf?: boolean
}

export interface Envelope<T> {
  data: T
  meta: Record<string, number>
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`

  if (!query) return url

  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue
    params.set(key, String(value))
  }

  const search = params.toString()

  return search ? `${url}?${search}` : url
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null

  const match = document.cookie.split('; ').find((entry) => entry.startsWith(`${name}=`))

  return match ? decodeURIComponent(match.slice(name.length + 1)) : null
}

function flattenErrors(errors: unknown): Record<string, string> | undefined {
  if (!errors || typeof errors !== 'object') return undefined

  const fields: Record<string, string> = {}

  for (const [key, value] of Object.entries(errors as Record<string, unknown>)) {
    if (Array.isArray(value) && typeof value[0] === 'string') {
      fields[key] = value[0]
    } else if (typeof value === 'string') {
      fields[key] = value
    }
  }

  return Object.keys(fields).length > 0 ? fields : undefined
}

function toApiError(response: Response, payload: unknown): ApiError {
  const status = response.status
  const body = (payload ?? {}) as { message?: string; errors?: unknown }
  const fields = flattenErrors(body.errors)
  const retryAfterHeader = response.headers.get('retry-after')
  const retryAfter =
    retryAfterHeader && Number(retryAfterHeader) > 0 ? Number(retryAfterHeader) : undefined

  if (status === 400 || status === 422) {
    return new ApiError('VALIDATION', body.message || 'Data yang dikirim tidak valid.', fields, {
      status,
      retryAfter,
    })
  }

  const mapping: Record<number, [ApiErrorCode, string]> = {
    401: ['UNAUTHORIZED', 'Sesi tidak valid atau sudah berakhir. Silakan masuk kembali.'],
    403: ['FORBIDDEN', body.message || 'Akses ditolak.'],
    404: ['NOT_FOUND', body.message || 'Data yang diminta tidak ditemukan.'],
    405: ['NOT_AVAILABLE', 'Aksi ini tidak tersedia untuk endpoint tersebut.'],
    409: ['CONFLICT', body.message || 'Terjadi konflik data.'],
    419: ['CSRF', 'Sesi keamanan kedaluwarsa. Muat ulang halaman lalu coba lagi.'],
    429: ['RATE_LIMIT', 'Terlalu banyak permintaan. Coba lagi beberapa saat lagi.'],
    500: ['SERVER', 'Terjadi kesalahan pada server. Coba lagi beberapa saat lagi.'],
    502: ['SERVER', 'Layanan sedang bermasalah. Coba lagi beberapa saat lagi.'],
    503: ['UNAVAILABLE', 'Layanan sedang tidak tersedia. Coba lagi beberapa saat lagi.'],
    504: ['UNAVAILABLE', 'Server terlalu lama merespons. Coba lagi beberapa saat lagi.'],
  }

  const [code, message] = mapping[status] ?? [
    'SERVER',
    'Permintaan gagal diproses. Silakan coba lagi.',
  ]

  return new ApiError(code, message, fields, { status, retryAfter })
}

/** Mengambil cookie CSRF Sanctum sebelum request state-changing. */
export async function ensureCsrf(): Promise<void> {
  try {
    await fetch(CSRF_URL, {
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
  } catch {
    throw new ApiError(
      'NETWORK',
      'Tidak dapat menyiapkan sesi keamanan. Periksa koneksi lalu coba lagi.',
    )
  }
}

async function sendRequest(
  url: string,
  options: RequestOptions,
  method: string,
): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  let body: BodyInit | undefined

  if (options.body instanceof FormData) {
    body = options.body
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(options.body)
  }

  if (method !== 'GET' && method !== 'HEAD') {
    const token = readCookie('XSRF-TOKEN')
    if (token) headers['X-XSRF-TOKEN'] = token
  }

  const signal =
    options.signal ??
    (typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal
      ? AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      : undefined)

  try {
    return await fetch(url, { method, headers, body, credentials: 'include', signal })
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') throw cause
    if (cause instanceof DOMException && cause.name === 'TimeoutError') {
      throw new ApiError(
        'TIMEOUT',
        'Server terlalu lama merespons. Periksa koneksi lalu coba lagi.',
      )
    }
    if (cause instanceof ApiError) throw cause
    throw new ApiError(
      'NETWORK',
      'Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.',
    )
  }
}

async function requestEnvelopeWithMethod<T>(
  method: string,
  path: string,
  options: RequestOptions,
): Promise<Envelope<T>> {
  const url = buildUrl(path, options.query)

  if (options.csrf) await ensureCsrf()

  let response = await sendRequest(url, options, method)

  if (response.status === 419 && options.retryOnCsrf !== false) {
    await ensureCsrf()
    response = await sendRequest(url, options, method)
  }

  const contentType = response.headers.get('content-type') ?? ''
  const payload = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : null

  if (!response.ok) throw toApiError(response, payload)

  if (response.status === 204 || payload === null) {
    return { data: null as T, meta: {} }
  }

  const envelope = payload as { data?: T; meta?: Record<string, number> }

  return { data: envelope.data as T, meta: envelope.meta ?? {} }
}

/**
 * Mengirim request dan mengembalikan `data` saja.
 * Gunakan `requestEnvelope` bila metadata pagination dibutuhkan.
 */
export function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  return requestEnvelopeWithMethod<T>(options.method ?? 'GET', path, options).then(
    (result) => result.data,
  )
}

/**
 * Mengirim request dan mengembalikan seluruh envelope `{ data, meta }`.
 * Menangani bootstrap CSRF, retry sekali saat `419`, timeout, dan pemetaan `ApiError`.
 */
export function requestEnvelope<T>(
  path: string,
  options: RequestOptions = {},
): Promise<Envelope<T>> {
  return requestEnvelopeWithMethod<T>(options.method ?? 'GET', path, options)
}
