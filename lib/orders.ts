import 'server-only'
import { randomBytes, randomUUID } from 'node:crypto'
import { and, desc, eq, inArray, sql } from 'drizzle-orm'
import type Stripe from 'stripe'
import { db } from './db'
import { cartItems, orderItems, orders, products, type OrderItemRow, type OrderRow } from './db/schema'
import { CURRENCY, shippingForSubtotal } from './catalog'
import { getCartView } from './cart'
import { stripe } from './stripe'
import type { AddressInput } from './validation'

export type OrderWithItems = {
  order: OrderRow
  items: OrderItemRow[]
}

export type StartCheckoutResult =
  | { ok: true; orderId: string; clientSecret: string; sessionId: string }
  | { ok: false; error: string }

export type PaymentSessionState = {
  sessionStatus: 'open' | 'expired' | 'complete' | 'missing'
  clientSecret: string | null
}

export type RestartPaymentResult =
  | { ok: true; paid: true }
  | { ok: true; clientSecret: string }
  | { ok: false; error: string }

function generateOrderId(): string {
  return `CZ-${randomBytes(4).toString('hex').toUpperCase()}`
}

type SessionItem = {
  name: string
  unitPriceCents: number
  quantity: number
}

async function createCheckoutSession(input: {
  orderId: string
  userId: string
  email: string
  items: SessionItem[]
  shippingCents: number
  currency: string
  attempt: number
}): Promise<Stripe.Checkout.Session> {
  const shippingLabel =
    input.shippingCents === 0
      ? 'Free standard shipping (3–6 business days)'
      : 'Standard shipping (3–6 business days)'

  const params: Stripe.Checkout.SessionCreateParams = {
    ui_mode: 'embedded_page',
    mode: 'payment',
    redirect_on_completion: 'never',
    adaptive_pricing: { enabled: false },
    customer_email: input.email,
    client_reference_id: input.orderId,
    metadata: { orderId: input.orderId, userId: input.userId },
    payment_intent_data: { metadata: { orderId: input.orderId, userId: input.userId } },
    line_items: input.items.map((item) => ({
      quantity: item.quantity,
      price_data: {
        currency: input.currency,
        unit_amount: item.unitPriceCents,
        product_data: { name: item.name },
      },
    })),
    shipping_options: [
      {
        shipping_rate_data: {
          type: 'fixed_amount',
          fixed_amount: { amount: input.shippingCents, currency: input.currency },
          display_name: shippingLabel,
        },
      },
    ],
  }

  return stripe.checkout.sessions.create(params, {
    idempotencyKey: `cartzy-order-${input.orderId}-session-${input.attempt}`,
  })
}

export async function startCheckoutForUser(
  user: { id: string; email: string },
  cartId: string | null | undefined,
  address: AddressInput,
): Promise<StartCheckoutResult> {
  if (!cartId) {
    return { ok: false, error: 'Your cart is empty.' }
  }

  const cart = await getCartView(cartId)
  if (!cart.items.length) {
    return { ok: false, error: 'Your cart is empty.' }
  }

  const stockProblem = cart.items.find((item) => item.stock <= 0 || item.quantity > item.stock)
  if (stockProblem) {
    return {
      ok: false,
      error:
        stockProblem.stock <= 0
          ? `${stockProblem.name} is sold out. Please remove it from your cart.`
          : `Only ${stockProblem.stock} of ${stockProblem.name} left in stock. Please update your cart.`,
    }
  }

  const subtotalCents = cart.items.reduce((sum, item) => sum + item.lineTotalCents, 0)
  const shippingCents = shippingForSubtotal(subtotalCents)
  const totalCents = subtotalCents + shippingCents
  const orderId = generateOrderId()

  const orderValues = {
    id: orderId,
    userId: user.id,
    status: 'pending',
    email: user.email,
    customerName: address.fullName,
    phone: address.phone || null,
    addressLine1: address.addressLine1,
    addressLine2: address.addressLine2 || null,
    city: address.city,
    state: address.state,
    postalCode: address.postalCode,
    country: address.country,
    subtotalCents,
    shippingCents,
    totalCents,
    currency: CURRENCY,
    cartId,
    paymentAttempts: 0,
  }

  const itemValues = cart.items.map((item) => ({
    id: randomUUID(),
    orderId,
    productId: item.productId,
    name: item.name,
    imageUrl: item.imageUrl,
    unitPriceCents: item.unitPriceCents,
    quantity: item.quantity,
    lineTotalCents: item.lineTotalCents,
  }))

  try {
    await db.transaction(async (tx) => {
      await tx.insert(orders).values(orderValues)
      await tx.insert(orderItems).values(itemValues)
    })

    const session = await createCheckoutSession({
      orderId,
      userId: user.id,
      email: user.email,
      items: itemValues,
      shippingCents,
      currency: CURRENCY,
      attempt: 1,
    })

    if (!session.client_secret) {
      throw new Error('Stripe did not return a client secret')
    }

    await db
      .update(orders)
      .set({ stripeSessionId: session.id, paymentAttempts: 1 })
      .where(eq(orders.id, orderId))

    return { ok: true, orderId, clientSecret: session.client_secret, sessionId: session.id }
  } catch (error) {
    console.error(
      '[cartzy] Failed to start checkout',
      error instanceof Error ? error.message : error,
    )
    await db.delete(orderItems).where(eq(orderItems.orderId, orderId)).catch(() => undefined)
    await db.delete(orders).where(eq(orders.id, orderId)).catch(() => undefined)
    return {
      ok: false,
      error: 'We could not start secure payment. Please try again in a moment.',
    }
  }
}

export async function getOrderWithItems(
  orderId: string,
  userId: string,
): Promise<OrderWithItems | null> {
  const [order] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.userId, userId)))
    .limit(1)

  if (!order) return null

  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId))
  return { order, items }
}

export async function listOrdersForUser(userId: string): Promise<OrderWithItems[]> {
  const orderRows = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt))
    .limit(30)

  if (!orderRows.length) return []

  const itemRows = await db
    .select()
    .from(orderItems)
    .where(
      inArray(
        orderItems.orderId,
        orderRows.map((order) => order.id),
      ),
    )

  const itemsByOrder = new Map<string, OrderItemRow[]>()
  for (const item of itemRows) {
    const list = itemsByOrder.get(item.orderId) ?? []
    list.push(item)
    itemsByOrder.set(item.orderId, list)
  }

  return orderRows.map((order) => ({ order, items: itemsByOrder.get(order.id) ?? [] }))
}

function sessionMatchesOrder(session: Stripe.Checkout.Session, order: OrderRow): boolean {
  const metadata = session.metadata ?? {}
  if (session.mode !== 'payment') return false
  if (session.payment_status !== 'paid') return false
  if (session.client_reference_id !== order.id) return false
  if (metadata.orderId !== order.id || metadata.userId !== order.userId) return false
  if (typeof session.amount_total !== 'number' || session.amount_total !== order.totalCents) {
    return false
  }
  if ((session.currency ?? '').toLowerCase() !== order.currency.toLowerCase()) return false
  return true
}

/**
 * Checks Stripe for the order's payment session and, only when the paid
 * amount, currency, order id and user id all match, marks the order paid and
 * decrements stock exactly once.
 */
export async function verifyOrderPayment(
  orderId: string,
  userId: string,
): Promise<OrderWithItems | null> {
  const data = await getOrderWithItems(orderId, userId)
  if (!data) return null

  const { order, items } = data
  if (order.status !== 'pending' || !order.stripeSessionId) {
    return data
  }

  let session: Stripe.Checkout.Session
  try {
    session = await stripe.checkout.sessions.retrieve(order.stripeSessionId)
  } catch (error) {
    console.error(
      '[cartzy] Could not retrieve Checkout Session for order',
      order.id,
      error instanceof Error ? error.message : error,
    )
    return data
  }

  if (!sessionMatchesOrder(session, order)) {
    return data
  }

  const paymentIntentId =
    typeof session.payment_intent === 'string'
      ? session.payment_intent
      : (session.payment_intent?.id ?? null)

  try {
    await db.transaction(async (tx) => {
      const updated = await tx
        .update(orders)
        .set({
          status: 'paid',
          paidAt: new Date(),
          paymentIntentId,
        })
        .where(
          and(eq(orders.id, order.id), eq(orders.userId, userId), eq(orders.status, 'pending')),
        )
        .returning({ id: orders.id })

      if (!updated.length) return

      for (const item of items) {
        await tx
          .update(products)
          .set({ stock: sql`greatest(${products.stock} - ${item.quantity}, 0)` })
          .where(eq(products.id, item.productId))
      }

      if (order.cartId && items.length) {
        await tx
          .delete(cartItems)
          .where(
            and(
              eq(cartItems.cartId, order.cartId),
              inArray(
                cartItems.productId,
                items.map((item) => item.productId),
              ),
            ),
          )
      }
    })
  } catch (error) {
    console.error(
      '[cartzy] Failed to fulfill order',
      order.id,
      error instanceof Error ? error.message : error,
    )
    return data
  }

  return getOrderWithItems(orderId, userId)
}

export async function getPendingPaymentSession(order: OrderRow): Promise<PaymentSessionState> {
  if (!order.stripeSessionId) {
    return { sessionStatus: 'missing', clientSecret: null }
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId)
    if (session.status === 'open') {
      return { sessionStatus: 'open', clientSecret: session.client_secret ?? null }
    }
    return {
      sessionStatus: session.status === 'complete' ? 'complete' : 'expired',
      clientSecret: null,
    }
  } catch (error) {
    console.error(
      '[cartzy] Could not load payment session for order',
      order.id,
      error instanceof Error ? error.message : error,
    )
    return { sessionStatus: 'missing', clientSecret: null }
  }
}

/**
 * Reopens payment for a pending order. An open session is reused; a new
 * session is only created after atomically claiming the next attempt number,
 * so concurrent requests cannot create two live sessions for one order.
 */
export async function restartOrderPayment(
  orderId: string,
  userId: string,
): Promise<RestartPaymentResult> {
  const data = await verifyOrderPayment(orderId, userId)
  if (!data) {
    return { ok: false, error: 'Order not found.' }
  }
  if (data.order.status === 'paid') {
    return { ok: true, paid: true }
  }
  if (data.order.status !== 'pending') {
    return { ok: false, error: 'This order can no longer be paid.' }
  }
  if (!data.items.length) {
    return { ok: false, error: 'This order has no items to pay for.' }
  }

  const currentSession = await getPendingPaymentSession(data.order)
  if (currentSession.sessionStatus === 'open' && currentSession.clientSecret) {
    return { ok: true, clientSecret: currentSession.clientSecret }
  }

  const currentAttempt = data.order.paymentAttempts
  const [claimed] = await db
    .update(orders)
    .set({ paymentAttempts: currentAttempt + 1 })
    .where(
      and(
        eq(orders.id, orderId),
        eq(orders.userId, userId),
        eq(orders.status, 'pending'),
        eq(orders.paymentAttempts, currentAttempt),
      ),
    )
    .returning({
      attempt: orders.paymentAttempts,
      email: orders.email,
      shippingCents: orders.shippingCents,
      currency: orders.currency,
    })

  if (!claimed) {
    return {
      ok: false,
      error: 'Payment is already being updated. Please refresh the page and try again.',
    }
  }

  try {
    const session = await createCheckoutSession({
      orderId,
      userId,
      email: claimed.email,
      items: data.items,
      shippingCents: claimed.shippingCents,
      currency: claimed.currency,
      attempt: claimed.attempt,
    })

    if (!session.client_secret) {
      throw new Error('Stripe did not return a client secret')
    }

    await db
      .update(orders)
      .set({ stripeSessionId: session.id })
      .where(and(eq(orders.id, orderId), eq(orders.userId, userId)))

    return { ok: true, clientSecret: session.client_secret }
  } catch (error) {
    console.error(
      '[cartzy] Failed to restart payment',
      orderId,
      error instanceof Error ? error.message : error,
    )
    return {
      ok: false,
      error: 'We could not start a new payment session. Please try again in a moment.',
    }
  }
}
