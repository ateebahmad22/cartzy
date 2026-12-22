'use server'

import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { getSession } from '@/lib/auth'
import { CART_COOKIE } from '@/lib/cookies'
import {
  getOrderWithItems,
  restartOrderPayment,
  startCheckoutForUser,
  verifyOrderPayment,
  type RestartPaymentResult,
  type StartCheckoutResult,
} from '@/lib/orders'
import { addressSchema, firstIssueMessage, type AddressInput } from '@/lib/validation'

export async function startCheckoutAction(address: AddressInput): Promise<StartCheckoutResult> {
  const session = await getSession()
  if (!session) {
    return { ok: false, error: 'Please sign in to check out.' }
  }

  const parsed = addressSchema.safeParse(address)
  if (!parsed.success) {
    return { ok: false, error: firstIssueMessage(parsed.error, 'Please check your shipping details.') }
  }

  const cartId = (await cookies()).get(CART_COOKIE)?.value
  const result = await startCheckoutForUser(session.user, cartId, parsed.data)

  if (result.ok) {
    revalidatePath('/orders')
  }

  return result
}

export async function confirmOrderPaymentAction(
  orderId: string,
  sessionId: string,
): Promise<{ ok: boolean; error?: string }> {
  const session = await getSession()
  if (!session) {
    return { ok: false, error: 'Please sign in again to confirm your order.' }
  }
  if (typeof orderId !== 'string' || typeof sessionId !== 'string') {
    return { ok: false, error: 'Invalid payment confirmation.' }
  }

  const existing = await getOrderWithItems(orderId, session.user.id)
  if (!existing) {
    return { ok: false, error: 'Order not found.' }
  }
  if (existing.order.stripeSessionId !== sessionId) {
    return { ok: false, error: 'We could not match that payment to your order.' }
  }

  const verified = await verifyOrderPayment(orderId, session.user.id)
  if (!verified || verified.order.status !== 'paid') {
    return {
      ok: false,
      error: 'Your payment is not confirmed yet. If you were charged, refresh this page in a moment.',
    }
  }

  revalidatePath('/', 'layout')
  return { ok: true }
}

export async function restartOrderPaymentAction(orderId: string): Promise<RestartPaymentResult> {
  const session = await getSession()
  if (!session) {
    return { ok: false, error: 'Please sign in to continue with payment.' }
  }
  if (typeof orderId !== 'string' || orderId.length > 64) {
    return { ok: false, error: 'Invalid order.' }
  }

  const result = await restartOrderPayment(orderId, session.user.id)
  if (result.ok) {
    revalidatePath(`/orders/${orderId}`)
    revalidatePath('/orders')
  }
  return result
}
