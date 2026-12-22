import { NextResponse, type NextRequest } from 'next/server'
import { getAuthBaseUrl, getUpstreamOrigin } from '@/lib/auth'
import {
  AUTH_COOKIE,
  AUTH_COOKIE_MAX_AGE,
  cookieOptionsForRequest,
  isSameOriginRequest,
  safeDecodeCookieValue,
  UPSTREAM_SESSION_COOKIE,
} from '@/lib/cookies'

type RouteContext = { params: Promise<{ all: string[] }> }

const GET_ROUTES = new Set(['get-session'])
const POST_ROUTES = new Set(['sign-in/email', 'sign-up/email', 'sign-out'])

function noStoreJson(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

function maxAgeFromSetCookie(header: string): number | null {
  const match = /max-age=(\d+)/i.exec(header)
  if (!match) return null
  return Number(match[1])
}

async function handle(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  const { all } = await context.params
  const path = (all ?? []).join('/')
  const method = request.method

  const isAllowed =
    (method === 'GET' && GET_ROUTES.has(path)) || (method === 'POST' && POST_ROUTES.has(path))

  if (!isAllowed) {
    return noStoreJson({ message: 'Not found.' }, 404)
  }

  if (method === 'POST' && !isSameOriginRequest(request)) {
    return noStoreJson({ message: 'Request blocked.' }, 403)
  }

  if (!process.env.NEON_AUTH_BASE_URL) {
    if (method === 'GET' && path === 'get-session') {
      return noStoreJson(null)
    }
    if (path === 'sign-out') {
      const response = noStoreJson({ success: true })
      response.cookies.set({
        name: AUTH_COOKIE,
        value: '',
        ...cookieOptionsForRequest(request, 0),
      })
      return response
    }
    return noStoreJson(
      { message: 'Sign-in requires NEON_AUTH_BASE_URL to be configured in .env.local.' },
      503,
    )
  }

  const headers = new Headers({ Accept: 'application/json' })

  if (method === 'POST') {
    const rawBody = await request.text()
    headers.set('Content-Type', 'application/json')
    headers.set('Origin', getUpstreamOrigin())
    headers.set('Referer', `${getUpstreamOrigin()}/`)

    const sessionCookie = request.cookies.get(AUTH_COOKIE)?.value
    if (sessionCookie) {
      headers.set(
        'Cookie',
        `${UPSTREAM_SESSION_COOKIE}=${safeDecodeCookieValue(sessionCookie)}`,
      )
    }

    let upstream: Response
    try {
      upstream = await fetch(`${getAuthBaseUrl()}/${path}`, {
        method: 'POST',
        headers,
        body: rawBody.length ? rawBody : '{}',
        cache: 'no-store',
      })
    } catch (error) {
      console.error(
        '[cartzy] Auth service request failed',
        error instanceof Error ? error.message : error,
      )
      return noStoreJson(
        { message: 'Sign-in is temporarily unavailable. Please try again in a moment.' },
        503,
      )
    }

    if (path === 'sign-in/email' || path === 'sign-up/email') {
      if (!upstream.ok) {
        const errorBody = (await upstream.json().catch(() => null)) as {
          code?: string
        } | null
        console.warn('[cartzy] Auth attempt rejected', upstream.status, errorBody?.code ?? 'unknown')

        if (path === 'sign-in/email') {
          return noStoreJson({ message: 'Incorrect email or password.' }, 401)
        }
        return noStoreJson(
          { message: 'We could not create that account. Try signing in instead.' },
          400,
        )
      }

      const data = (await upstream.json().catch(() => null)) as {
        user?: { id?: string; name?: string; email?: string }
        token?: string
      } | null

      const setCookies = upstream.headers.getSetCookie?.() ?? []
      const sessionHeader = setCookies.find((header) =>
        header.startsWith(`${UPSTREAM_SESSION_COOKIE}=`),
      )

      if (!data?.user?.id || !data.user.email || !sessionHeader) {
        console.error('[cartzy] Auth response missing session cookie or user')
        return noStoreJson(
          { message: 'We could not finish signing you in. Please try again.' },
          502,
        )
      }

      const rawValue = sessionHeader.slice(UPSTREAM_SESSION_COOKIE.length + 1).split(';')[0]
      const sessionValue = safeDecodeCookieValue(rawValue)
      const maxAge = maxAgeFromSetCookie(sessionHeader) ?? AUTH_COOKIE_MAX_AGE

      const response = noStoreJson({
        user: { id: data.user.id, name: data.user.name ?? '', email: data.user.email },
      })
      response.cookies.set({
        name: AUTH_COOKIE,
        value: sessionValue,
        ...cookieOptionsForRequest(request, sessionValue ? maxAge : 0),
      })
      return response
    }

    // sign-out: always clear the local session cookie, even if upstream is unhappy.
    const response = noStoreJson({ success: true })
    response.cookies.set({
      name: AUTH_COOKIE,
      value: '',
      ...cookieOptionsForRequest(request, 0),
    })
    return response
  }

  // GET /get-session: forward the session cookie to Neon Auth.
  const upstreamHeaders = new Headers({ Accept: 'application/json' })
  const sessionCookie = request.cookies.get(AUTH_COOKIE)?.value
  if (sessionCookie) {
    upstreamHeaders.set(
      'Cookie',
      `${UPSTREAM_SESSION_COOKIE}=${safeDecodeCookieValue(sessionCookie)}`,
    )
  }

  try {
    const upstream = await fetch(`${getAuthBaseUrl()}/${path}`, {
      headers: upstreamHeaders,
      cache: 'no-store',
    })
    const text = await upstream.text()
    let data: unknown = null
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }

    if (!data || typeof data !== 'object' || !('user' in data) || !('session' in data)) {
      return noStoreJson(null)
    }

    const session = data as { user?: { id?: string; name?: string; email?: string } }
    if (!session.user?.id || !session.user.email) {
      return noStoreJson(null)
    }

    return noStoreJson({
      user: { id: session.user.id, name: session.user.name ?? '', email: session.user.email },
      session: (data as { session: unknown }).session,
    })
  } catch (error) {
    console.error(
      '[cartzy] Session check failed',
      error instanceof Error ? error.message : error,
    )
    return noStoreJson({ message: 'Session check unavailable.' }, 503)
  }
}

export async function GET(request: NextRequest, context: RouteContext) {
  return handle(request, context)
}

export async function POST(request: NextRequest, context: RouteContext) {
  return handle(request, context)
}
