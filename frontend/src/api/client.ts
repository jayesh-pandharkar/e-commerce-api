import type { ErrorResponse } from '../types/api'

/** Key used to store the JWT in browser localStorage. */
export const TOKEN_STORAGE_KEY = 'commercex_token'

/**
 * Resolves an API path against `VITE_API_BASE_URL` when set (production).
 * - When unset/empty (local dev), returns the relative `/api/...` path so the
 *   Vite proxy handles requests.
 * - Trims trailing slashes and avoids duplicating `/api` if both base URL and
 *   path include it.
 */
function resolveApiUrl(path: string): string {
  const rawBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? ''
  if (!rawBase) {
    return path
  }
  const base = rawBase.replace(/\/+$/, '')
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  if (base.endsWith('/api') && (normalizedPath === '/api' || normalizedPath.startsWith('/api/'))) {
    return `${base}${normalizedPath.slice(4)}`
  }
  return `${base}${normalizedPath}`
}

export type ResponseType = 'json' | 'text' | 'void'

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  /** Defaults to true. Set to false for public auth routes (login/register). */
  auth?: boolean
  /** Defaults to 'json'. Use 'text' for /api/users/me and 'void' for 204 responses. */
  responseType?: ResponseType
}

/**
 * Structured error thrown for HTTP error responses and network failures.
 * Compatible with TypeScript erasableSyntaxOnly (no parameter properties).
 */
export class ApiError extends Error {
  readonly status: number
  readonly error: string
  readonly path: string
  readonly timestamp?: string

  constructor(params: {
    status: number
    error: string
    message: string
    path: string
    timestamp?: string
  }) {
    super(params.message)
    this.name = 'ApiError'
    this.status = params.status
    this.error = params.error
    this.path = params.path
    this.timestamp = params.timestamp
  }
}

type UnauthorizedHandler = () => void

let unauthorizedHandler: UnauthorizedHandler | null = null

/**
 * Allows AuthContext (Phase 1C) to react to HTTP 401 responses without
 * coupling this client module to React state.
 */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler
}

function isErrorResponseBody(value: unknown): value is ErrorResponse {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return (
    typeof record.status === 'number' &&
    typeof record.error === 'string' &&
    typeof record.message === 'string' &&
    typeof record.path === 'string'
  )
}

function defaultMessageForStatus(status: number, statusText: string): string {
  if (status === 401) {
    return 'Your session has expired or you are not authenticated. Please log in again.'
  }
  if (status === 403) {
    return 'Access denied. You do not have permission to perform this action.'
  }
  if (statusText) {
    return `Request failed (${status} ${statusText}).`
  }
  return `Request failed with status ${status}.`
}

function parseJsonSafely(rawText: string): { ok: true; data: unknown } | { ok: false } {
  try {
    return { ok: true, data: JSON.parse(rawText) as unknown }
  } catch {
    return { ok: false }
  }
}

function buildApiError(response: Response, rawText: string, path: string): ApiError {
  if (rawText) {
    const parsed = parseJsonSafely(rawText)
    if (parsed.ok && isErrorResponseBody(parsed.data)) {
      return new ApiError({
        status: parsed.data.status,
        error: parsed.data.error,
        message: parsed.data.message,
        path: parsed.data.path,
        timestamp: parsed.data.timestamp,
      })
    }

    return new ApiError({
      status: response.status,
      error: response.statusText || 'Error',
      message: rawText,
      path,
    })
  }

  // Handles empty 401/403 bodies returned directly by Spring Security filters
  return new ApiError({
    status: response.status,
    error: response.statusText || 'Error',
    message: defaultMessageForStatus(response.status, response.statusText),
    path,
  })
}

/**
 * Shared fetch wrapper for all CommerceX API modules.
 * - Uses relative `/api/...` paths so Vite proxies requests to localhost:8080.
 * - Attaches `Authorization: Bearer <token>` when auth is true and a token is stored.
 * - Handles JSON responses, plain-text responses, 204 No Content, and error bodies.
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    method = 'GET',
    body,
    auth = true,
    responseType = 'json',
  } = options

  const headers: Record<string, string> = {}

  if (auth) {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }
  }

  let fetchBody: string | undefined
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    fetchBody = JSON.stringify(body)
  }

  let response: Response
  try {
    response = await fetch(resolveApiUrl(path), {
      method,
      headers,
      body: fetchBody,
    })
  } catch {
    throw new ApiError({
      status: 0,
      error: 'Network Error',
      message: 'Unable to reach the server. Please check that the backend is running.',
      path,
    })
  }

  // HTTP 204 No Content: no body to read or parse
  if (response.status === 204) {
    return undefined as T
  }

  const rawText = await response.text()

  if (!response.ok) {
    // Only notify on 401 (unauthenticated/expired), never on 403 permission errors
    if (response.status === 401 && unauthorizedHandler) {
      unauthorizedHandler()
    }
    throw buildApiError(response, rawText, path)
  }

  if (responseType === 'void' || !rawText) {
    return undefined as T
  }

  if (responseType === 'text') {
    return rawText as T
  }

  const parsed = parseJsonSafely(rawText)
  if (!parsed.ok) {
    throw new ApiError({
      status: response.status,
      error: 'Invalid JSON',
      message: 'The server returned an unexpected response format.',
      path,
    })
  }

  return parsed.data as T
}
