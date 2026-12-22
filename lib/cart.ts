import 'server-only'
import { randomUUID } from 'node:crypto'
import { and, eq } from 'drizzle-orm'
import { db, isDatabaseConfigured } from './db'
import { cartItems, products } from './db/schema'
import {
  localAddCartItem,
  localGetCartView,
  localRemoveCartItem,
  localUpdateCartItem,
} from './local-store'
import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  MAX_ITEM_QUANTITY,
  shippingForSubtotal,
} from './catalog'

import type { CartLine, CartView } from './cart-types'

export type { CartLine, CartView } from './cart-types'

export type CartMutationResult =
  | { ok: true; cart: CartView }
  | { ok: false; error: string; status: number }

export function emptyCart(): CartView {
  return {
    items: [],
    count: 0,
    subtotalCents: 0,
    shippingCents: 0,
    totalCents: 0,
    freeShippingThresholdCents: FREE_SHIPPING_THRESHOLD_CENTS,
    freeShippingRemainingCents: FREE_SHIPPING_THRESHOLD_CENTS,
  }
}

export async function getCartView(cartId: string | null | undefined): Promise<CartView> {
  if (!isDatabaseConfigured) return localGetCartView(cartId)
  if (!cartId) return emptyCart()

  const rows = await db
    .select({
      productId: cartItems.productId,
      quantity: cartItems.quantity,
      name: products.name,
      imageUrl: products.imageUrl,
      priceCents: products.priceCents,
      compareAtCents: products.compareAtCents,
      stock: products.stock,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .where(eq(cartItems.cartId, cartId))
    .orderBy(cartItems.createdAt)

  const items: CartLine[] = rows
    .filter((row) => row.quantity > 0)
    .map((row) => ({
      productId: row.productId,
      name: row.name,
      imageUrl: row.imageUrl,
      unitPriceCents: row.priceCents,
      compareAtCents: row.compareAtCents,
      quantity: row.quantity,
      lineTotalCents: row.priceCents * row.quantity,
      stock: row.stock,
      maxQuantity: Math.min(row.stock, MAX_ITEM_QUANTITY),
    }))

  const subtotalCents = items.reduce((sum, item) => sum + item.lineTotalCents, 0)
  const shippingCents = shippingForSubtotal(subtotalCents)

  return {
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotalCents,
    shippingCents,
    totalCents: subtotalCents + shippingCents,
    freeShippingThresholdCents: FREE_SHIPPING_THRESHOLD_CENTS,
    freeShippingRemainingCents: Math.max(FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents, 0),
  }
}

export async function addCartItem(
  cartId: string,
  productId: string,
  quantity: number,
): Promise<CartMutationResult> {
  if (!isDatabaseConfigured) return localAddCartItem(cartId, productId, quantity)
  const [product] = await db
    .select({ id: products.id, name: products.name, stock: products.stock })
    .from(products)
    .where(eq(products.id, productId))
    .limit(1)

  if (!product) {
    return { ok: false, error: 'That product is no longer available.', status: 404 }
  }
  if (product.stock <= 0) {
    return { ok: false, error: `${product.name} is sold out.`, status: 409 }
  }

  const [existing] = await db
    .select({ id: cartItems.id, quantity: cartItems.quantity })
    .from(cartItems)
    .where(and(eq(cartItems.cartId, cartId), eq(cartItems.productId, productId)))
    .limit(1)

  const nextQuantity = Math.min((existing?.quantity ?? 0) + quantity, MAX_ITEM_QUANTITY)

  if (nextQuantity > product.stock) {
    return {
      ok: false,
      error: `Only ${product.stock} of ${product.name} left in stock.`,
      status: 409,
    }
  }

  if (existing) {
    await db.update(cartItems).set({ quantity: nextQuantity }).where(eq(cartItems.id, existing.id))
  } else {
    await db
      .insert(cartItems)
      .values({ id: randomUUID(), cartId, productId, quantity: nextQuantity })
  }

  return { ok: true, cart: await getCartView(cartId) }
}

export async function updateCartItem(
  cartId: string,
  productId: string,
  quantity: number,
): Promise<CartMutationResult> {
  if (!isDatabaseConfigured) return localUpdateCartItem(cartId, productId, quantity)
  if (quantity <= 0) {
    return removeCartItem(cartId, productId)
  }

  const [product] = await db
    .select({ name: products.name, stock: products.stock })
    .from(products)
    .where(eq(products.id, productId))
    .limit(1)

  if (!product) {
    return { ok: false, error: 'That product is no longer available.', status: 404 }
  }
  if (quantity > product.stock) {
    return {
      ok: false,
      error:
        product.stock <= 0
          ? `${product.name} is sold out.`
          : `Only ${product.stock} of ${product.name} left in stock.`,
      status: 409,
    }
  }

  const updated = await db
    .update(cartItems)
    .set({ quantity })
    .where(and(eq(cartItems.cartId, cartId), eq(cartItems.productId, productId)))
    .returning({ id: cartItems.id })

  if (!updated.length) {
    return { ok: false, error: 'That item is no longer in your cart.', status: 404 }
  }

  return { ok: true, cart: await getCartView(cartId) }
}

export async function removeCartItem(cartId: string, productId: string): Promise<CartMutationResult> {
  if (!isDatabaseConfigured) return localRemoveCartItem(cartId, productId)
  await db
    .delete(cartItems)
    .where(and(eq(cartItems.cartId, cartId), eq(cartItems.productId, productId)))

  return { ok: true, cart: await getCartView(cartId) }
}
