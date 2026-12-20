import type { JwtPayload, Role } from '../types/api'

const VALID_ROLES: ReadonlySet<string> = new Set<Role>(['USER', 'ADMIN'])

/**
 * Decodes the Base64URL-encoded payload segment of a JWT into a typed object.
 *
 * Security note: This does NOT verify the cryptographic signature and must
 * ONLY be used for client-side UX (displaying email/role, hiding admin links,
 * checking expiry). The Spring Boot backend remains authoritative.
 */
export function decodeJwt(token: string): JwtPayload | null {
  if (!token) return null

  const parts = token.split('.')
  if (parts.length !== 3) return null

  const payloadSegment = parts[1]
  if (!payloadSegment) return null

  try {
    // Convert Base64URL -> standard Base64 and restore required padding
    const base64 = payloadSegment.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      '=',
    )

    const binary = atob(padded)
    const utf8 = decodeURIComponent(
      binary
        .split('')
        .map((char) => '%' + char.charCodeAt(0).toString(16).padStart(2, '0'))
        .join(''),
    )

    const parsed: unknown = JSON.parse(utf8)
    if (typeof parsed !== 'object' || parsed === null) return null

    const record = parsed as Record<string, unknown>
    if (
      typeof record.sub !== 'string' ||
      typeof record.role !== 'string' ||
      !VALID_ROLES.has(record.role) ||
      typeof record.iat !== 'number' ||
      typeof record.exp !== 'number'
    ) {
      return null
    }

    return {
      sub: record.sub,
      role: record.role as Role,
      iat: record.iat,
      exp: record.exp,
    }
  } catch {
    return null
  }
}

/**
 * Returns true if the token is missing, malformed, or past its `exp` claim.
 * Optional `bufferSeconds` lets callers treat nearly-expired tokens as expired.
 */
export function isTokenExpired(token: string, bufferSeconds = 0): boolean {
  const payload = decodeJwt(token)
  if (!payload) return true

  const expiryMs = payload.exp * 1000
  const thresholdMs = Date.now() + bufferSeconds * 1000
  return expiryMs <= thresholdMs
}

/**
 * Returns milliseconds remaining until the JWT `exp` claim, or 0 if expired/invalid.
 */
export function getTokenRemainingMs(token: string): number {
  const payload = decodeJwt(token)
  if (!payload) return 0

  return Math.max(0, payload.exp * 1000 - Date.now())
}
