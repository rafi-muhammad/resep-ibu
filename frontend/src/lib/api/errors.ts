export type ApiErrorCode =
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'CONFLICT'
  | 'UNAUTHORIZED'
  | 'NOT_AVAILABLE'
  | 'FORBIDDEN'
  | 'RATE_LIMIT'
  | 'SERVER'
  | 'UNAVAILABLE'
  | 'NETWORK'
  | 'TIMEOUT'
  | 'CSRF'

export interface ApiErrorOptions {
  /** Status HTTP asli, bila error berasal dari response server. */
  status?: number
  /** Detik tunggu dari header `Retry-After` pada respons 429. */
  retryAfter?: number
}

/**
 * Error data layer dengan bentuk yang sama untuk adapter mock dan HTTP.
 * `fields` dipakai form untuk menempelkan pesan ke kontrol terkait.
 */
export class ApiError extends Error {
  readonly code: ApiErrorCode
  readonly fields?: Record<string, string>
  readonly status?: number
  readonly retryAfter?: number

  constructor(
    code: ApiErrorCode,
    message: string,
    fields?: Record<string, string>,
    options?: ApiErrorOptions,
  ) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.fields = fields
    this.status = options?.status
    this.retryAfter = options?.retryAfter
  }
}
