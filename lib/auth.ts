import 'server-only'
import { cookies } from 'next/headers'
import { AUTH_COOKIE, safeDecodeCookieValue, UPSTREAM_SESSION_COOKIE } from './cookies'

export type AuthUser = {
  id: string
  name: string
  email: string
  emailVerified?: boolean
  image?: string | null
}

export type AuthSession = {
  user: AuthUser
  session: {
    id?: string
    expiresAt: string
  }
}

export function getAuthBaseUrl(): string {
  const url = process.env.NEON_AUTH_BASE_URL
  if (!url) throw new Error('NEON_AUTH_BASE_URL is not configured')
  return url.replace(/\/+$/, '')
}

/**
 * Neon Auth checks the Origin on POST requests. The proxy in
 * app/api/auth/[...all] already enforces same-origin for browser calls, so
 * server-to-server requests identify as the trusted localhost origin that
 * Neon Auth allows by default.
 */
export function getUpstreamOrigin(): string {
  return process.env.NEON_AUTH_ORIGIN ?? 'http://localhost:3000'
}

export async function getSessionFromToken(token: string | undefined): Promise<AuthSession | null> {
  if (!process.env.NEON_AUTH_BASE_URL) return null
  const value = safeDecodeCookieValue(token)
  if (!value) return null
  try {
    const response = await fetch(`${getAuthBaseUrl()}/get-session`, {
      headers: {
        Accept: 'application/json',
        Cookie: `${UPSTREAM_SESSION_COOKIE}=${value}`,
      },
      cache: 'no-store',
    })
    if (!response.ok) return null
    const data = (await response.json()) as Partial<AuthSession> | null
    if (!data?.user?.id || !data.user.email) return null
    return {
      user: {
        id: String(data.user.id),
        name: String(data.user.name ?? ''),
        email: String(data.user.email),
        emailVerified: Boolean(data.user.emailVerified),
        image: data.user.image ?? null,
      },
      session: {
        id: data.session?.id ? String(data.session.id) : undefined,
        expiresAt: String(data.session?.expiresAt ?? ''),
      },
    }
  } catch (error) {
    console.error('[cartzy] Session lookup failed', error instanceof Error ? error.message : error)
    return null
  }
}

export async function getSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies()
  return getSessionFromToken(cookieStore.get(AUTH_COOKIE)?.value)
}

export async function requireSession(): Promise<AuthSession> {
  const session = await getSession()
  if (!session) throw new Error('UNAUTHORIZED')
  return session
}
