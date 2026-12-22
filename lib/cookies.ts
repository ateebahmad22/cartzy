import type { NextRequest } from 'next/server'

export const CART_COOKIE = 'cartzy_cart'
export const AUTH_COOKIE = 'cartzy_session'
export const UPSTREAM_SESSION_COOKIE = '__Secure-neon-auth.session_token'
export const CART_COOKIE_MAX_AGE = 60 * 60 * 24 * 30
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7

export function safeDecodeCookieValue(value: string | undefined): string {
  if (!value) return ''
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function requestHost(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-host')
  if (forwarded) return forwarded.split(',')[0].trim()
  const host = request.headers.get('host')
  if (host) return host
  return request.nextUrl.host
}

/**
 * Preview runs inside a cross-site iframe, so cookies there need
 * SameSite=None; Secure; Partitioned. Plain localhost testing stays on Lax.
 */
export function cookieOptionsForRequest(
  request: NextRequest,
  maxAge: number,
): {
  httpOnly: true
  secure: boolean
  sameSite: 'none' | 'lax'
  partitioned: boolean
  path: string
  maxAge: number
} {
  const hostname = requestHost(request).split(':')[0].toLowerCase()
  const isLocal =
    hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]' || hostname === '::1'
  if (isLocal) {
    return { httpOnly: true, secure: false, sameSite: 'lax', partitioned: false, path: '/', maxAge }
  }
  return { httpOnly: true, secure: true, sameSite: 'none', partitioned: true, path: '/', maxAge }
}

export function isSameOriginRequest(request: NextRequest): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return true
  try {
    const originUrl = new URL(origin)
    const host = requestHost(request)
    return originUrl.host === host
  } catch {
    return false
  }
}

export function clientIp(request: NextRequest): string | null {
  const forwarded = request.headers.get('x-forwarded-for')
  if (!forwarded) return null
  return forwarded.split(',')[0].trim().slice(0, 64) || null
}
