import { env } from '#/env'

import type {
  ApiErrorPayload,
  ApiValidationErrors,
} from '#/features/sirc/types/api.types'

const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])
const XSRF_COOKIE_NAME = env.VITE_XSRF_COOKIE_NAME

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  headers?: HeadersInit
  signal?: AbortSignal
  csrf?: boolean | 'refresh'
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string | null
  readonly context: Record<string, unknown>
  readonly validationErrors: ApiValidationErrors
  readonly traceId: string | null

  constructor(
    message: string,
    {
      status,
      code = null,
      context = {},
      validationErrors = {},
      traceId = null,
    }: {
      status: number
      code?: string | null
      context?: Record<string, unknown>
      validationErrors?: ApiValidationErrors
      traceId?: string | null
    },
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.context = context
    this.validationErrors = validationErrors
    this.traceId = traceId
  }
}

export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, headers, signal, csrf = true }: RequestOptions = {},
): Promise<T> {
  const includeCsrf = csrf !== false && UNSAFE_METHODS.has(method)

  if (includeCsrf) {
    await ensureCsrfCookie({ force: csrf === 'refresh' })
  }

  const response = await sendRequest(path, {
    method,
    body,
    headers,
    signal,
    includeCsrf,
  })

  if (response.status === 419 && includeCsrf) {
    await ensureCsrfCookie({ force: true })

    const retry = await sendRequest(path, {
      method,
      body,
      headers,
      signal,
      includeCsrf,
    })

    return parseResponse<T>(retry)
  }

  return parseResponse<T>(response)
}

export async function ensureCsrfCookie({
  force = false,
}: {
  force?: boolean
} = {}): Promise<void> {
  if (typeof document === 'undefined') return
  if (!force && getCookieValue(XSRF_COOKIE_NAME)) return

  if (force) {
    clearCookieValue(XSRF_COOKIE_NAME)
  }

  const response = await fetch(buildApiUrl('/sanctum/csrf-cookie'), {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
    headers: {
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
  })

  if (!response.ok && response.status !== 204) {
    throw new ApiError(
      'No se pudo preparar una sesión segura.',
      { status: response.status },
    )
  }

  if (!getCookieValue(XSRF_COOKIE_NAME)) {
    throw new ApiError(
      'El navegador no guardó la cookie de seguridad necesaria para continuar.',
      {
        status: 0,
        code: 'CSRF_COOKIE_MISSING',
      },
    )
  }
}

async function sendRequest(
  path: string,
  {
    method,
    body,
    headers,
    signal,
    includeCsrf,
  }: {
    method: RequestOptions['method'] & string
    body: unknown
    headers?: HeadersInit
    signal?: AbortSignal
    includeCsrf: boolean
  },
): Promise<Response> {
  const requestHeaders = new Headers(headers)
  requestHeaders.set('Accept', 'application/json')
  requestHeaders.set('X-Requested-With', 'XMLHttpRequest')

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData

  if (body !== undefined && !isFormData) {
    requestHeaders.set('Content-Type', 'application/json')
  }

  if (includeCsrf) {
    const xsrfToken = getCookieValue(XSRF_COOKIE_NAME)
    if (xsrfToken) requestHeaders.set('X-XSRF-TOKEN', xsrfToken)
  }

  return fetch(buildApiUrl(path), {
    method,
    credentials: 'include',
    cache: 'no-store',
    headers: requestHeaders,
    signal,
    ...(body === undefined
      ? {}
      : {
          body: isFormData ? body : JSON.stringify(body),
        }),
  })
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T

  const payload = await readJson(response)
  if (!response.ok) throw toApiError(response, payload)

  return payload as T
}

async function readJson(response: Response): Promise<unknown> {
  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) return null

  try {
    return await response.json()
  } catch {
    return null
  }
}

function toApiError(response: Response, payload: unknown): ApiError {
  const body = isRecord(payload) ? (payload as ApiErrorPayload) : null

  return new ApiError(
    body?.message || `El servidor no pudo completar la operación (código ${response.status}).`,
    {
      status: response.status,
      code: body?.code ?? body?.error ?? null,
      context: body?.context ?? {},
      validationErrors: normalizeValidationErrors(body?.errors),
      traceId: body?.trace_id ?? null,
    },
  )
}

function normalizeValidationErrors(
  errors: ApiErrorPayload['errors'],
): ApiValidationErrors {
  if (!errors) return {}

  return Object.fromEntries(
    Object.entries(errors).map(([field, messages]) => [
      field,
      Array.isArray(messages) ? messages.map(String) : [String(messages)],
    ]),
  )
}

function buildApiUrl(path: string): string {
  const baseUrl = env.VITE_API_URL.replace(/\/$/, '')
  const normalizedPath = path.startsWith('/') ? path : `/api/${path}`

  return `${baseUrl}${normalizedPath}`
}

function getCookieValue(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined

  const cookie = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${name}=`))

  if (!cookie) return undefined

  return decodeURIComponent(cookie.split('=').slice(1).join('='))
}

function clearCookieValue(name: string): void {
  if (typeof document === 'undefined') return

  const expiredCookie = `${encodeURIComponent(name)}=; Path=/; Max-Age=0; SameSite=Lax`
  document.cookie = expiredCookie

  if (window.location.hostname) {
    document.cookie = `${expiredCookie}; Domain=${window.location.hostname}`
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
