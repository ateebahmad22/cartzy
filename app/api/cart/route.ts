import { randomUUID } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import {
  addCartItem,
  getCartView,
  removeCartItem,
  updateCartItem,
  type CartMutationResult,
} from '@/lib/cart'
import {
  CART_COOKIE,
  CART_COOKIE_MAX_AGE,
  cookieOptionsForRequest,
  isSameOriginRequest,
} from '@/lib/cookies'
import { cartAddSchema, cartUpdateSchema } from '@/lib/validation'

type CartResolution = { cartId: string; isNew: boolean }

function resolveCart(request: NextRequest): CartResolution {
  const existing = request.cookies.get(CART_COOKIE)?.value
  if (existing && /^[a-zA-Z0-9-]{8,64}$/.test(existing)) {
    return { cartId: existing, isNew: false }
  }
  return { cartId: randomUUID(), isNew: true }
}

function respond(
  request: NextRequest,
  resolution: CartResolution,
  body: unknown,
  status = 200,
): NextResponse {
  const response = NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  })
  if (resolution.isNew) {
    response.cookies.set({
      name: CART_COOKIE,
      value: resolution.cartId,
      ...cookieOptionsForRequest(request, CART_COOKIE_MAX_AGE),
    })
  }
  return response
}

function mutationResponse(
  request: NextRequest,
  resolution: CartResolution,
  result: CartMutationResult,
): NextResponse {
  if (!result.ok) {
    return respond(request, resolution, { error: result.error }, result.status)
  }
  return respond(request, resolution, result.cart)
}

function serverError(error: unknown): NextResponse {
  console.error('[cartzy] Cart request failed', error instanceof Error ? error.message : error)
  return NextResponse.json(
    { error: 'Something went wrong with your cart. Please try again.' },
    { status: 500, headers: { 'Cache-Control': 'no-store' } },
  )
}

export async function GET(request: NextRequest) {
  try {
    const resolution = resolveCart(request)
    const cart = await getCartView(resolution.cartId)
    return respond(request, resolution, cart)
  } catch (error) {
    return serverError(error)
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Request blocked.' }, { status: 403 })
  }
  const resolution = resolveCart(request)
  try {
    const payload = await request.json().catch(() => null)
    const parsed = cartAddSchema.safeParse(payload)
    if (!parsed.success) {
      return respond(
        request,
        resolution,
        { error: parsed.error.issues[0]?.message ?? 'Invalid cart request.' },
        400,
      )
    }
    const result = await addCartItem(
      resolution.cartId,
      parsed.data.productId,
      parsed.data.quantity ?? 1,
    )
    return mutationResponse(request, resolution, result)
  } catch (error) {
    return serverError(error)
  }
}

export async function PATCH(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Request blocked.' }, { status: 403 })
  }
  const resolution = resolveCart(request)
  try {
    const payload = await request.json().catch(() => null)
    const parsed = cartUpdateSchema.safeParse(payload)
    if (!parsed.success) {
      return respond(
        request,
        resolution,
        { error: parsed.error.issues[0]?.message ?? 'Invalid cart update.' },
        400,
      )
    }
    const result = await updateCartItem(
      resolution.cartId,
      parsed.data.productId,
      parsed.data.quantity,
    )
    return mutationResponse(request, resolution, result)
  } catch (error) {
    return serverError(error)
  }
}

export async function DELETE(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Request blocked.' }, { status: 403 })
  }
  const resolution = resolveCart(request)
  try {
    const productId = request.nextUrl.searchParams.get('productId') ?? ''
    const parsed = cartAddSchema.safeParse({ productId })
    if (!parsed.success) {
      return respond(request, resolution, { error: 'Invalid cart item.' }, 400)
    }
    const result = await removeCartItem(resolution.cartId, parsed.data.productId)
    return mutationResponse(request, resolution, result)
  } catch (error) {
    return serverError(error)
  }
}
