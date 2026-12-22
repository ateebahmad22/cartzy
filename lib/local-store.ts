import 'server-only'
import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  MAX_ITEM_QUANTITY,
  shippingForSubtotal,
  type CategorySlug,
  type SortKey,
} from './catalog'
import type { CartLine, CartView } from './cart-types'
import type { ProductView } from './product-types'

export const LOCAL_PRODUCTS: ProductView[] = [
  {
    id: 'prod-headphones',
    name: 'Studio Quiet Wireless Headphones',
    description:
      'Active noise-cancelling over-ear headphones with plush memory-foam cushions, 40-hour battery life, and crisp balanced sound for work or travel.',
    category: 'tech',
    priceCents: 14900,
    compareAtCents: 18900,
    rating: 4.8,
    reviewCount: 412,
    imageUrl: '/products/headphones.png',
    stock: 24,
    badge: 'Bestseller',
    featured: true,
    createdAt: new Date('2026-01-10T00:00:00Z'),
  },
  {
    id: 'prod-smartwatch',
    name: 'Halo Everyday Smartwatch',
    description:
      'Slim matte-case smartwatch with an always-on display, sleep and heart-rate tracking, GPS workouts, and a soft sand silicone band.',
    category: 'tech',
    priceCents: 19900,
    compareAtCents: 24900,
    rating: 4.7,
    reviewCount: 286,
    imageUrl: '/products/smartwatch.png',
    stock: 18,
    badge: 'New',
    featured: true,
    createdAt: new Date('2026-01-12T00:00:00Z'),
  },
  {
    id: 'prod-speaker',
    name: 'Pebble Knit Bluetooth Speaker',
    description:
      'Splash-resistant portable speaker wrapped in woven acoustic fabric with a bright grab loop and rich 360-degree room-filling audio.',
    category: 'tech',
    priceCents: 7900,
    compareAtCents: null,
    rating: 4.6,
    reviewCount: 194,
    imageUrl: '/products/speaker.png',
    stock: 30,
    badge: null,
    featured: false,
    createdAt: new Date('2026-01-14T00:00:00Z'),
  },
  {
    id: 'prod-backpack',
    name: 'Field Canvas Commuter Backpack',
    description:
      'Heavyweight sand canvas backpack trimmed with vegetable-tanned leather buckles, a padded 15-inch laptop sleeve, and side bottle pockets.',
    category: 'style',
    priceCents: 11800,
    compareAtCents: 14500,
    rating: 4.9,
    reviewCount: 329,
    imageUrl: '/products/backpack.png',
    stock: 15,
    badge: 'Top rated',
    featured: true,
    createdAt: new Date('2026-01-16T00:00:00Z'),
  },
  {
    id: 'prod-sneakers',
    name: 'CloudKnit Everyday Runners',
    description:
      'Breathable engineered-knit sneakers with responsive cushioned midsoles and bright heel tabs built for long walks and daily errands.',
    category: 'style',
    priceCents: 10900,
    compareAtCents: 12900,
    rating: 4.7,
    reviewCount: 251,
    imageUrl: '/products/sneakers.png',
    stock: 22,
    badge: 'Save 16%',
    featured: true,
    createdAt: new Date('2026-01-18T00:00:00Z'),
  },
  {
    id: 'prod-sunglasses',
    name: 'Solstice Polarized Aviators',
    description:
      'Featherlight gold-tone metal frames paired with anti-glare deep green polarized lenses offering full UV400 protection.',
    category: 'style',
    priceCents: 6400,
    compareAtCents: null,
    rating: 4.5,
    reviewCount: 168,
    imageUrl: '/products/sunglasses.png',
    stock: 35,
    badge: null,
    featured: false,
    createdAt: new Date('2026-01-20T00:00:00Z'),
  },
  {
    id: 'prod-lamp',
    name: 'Sunbeam Ceramic Dome Lamp',
    description:
      'Playful mid-century table lamp pairing a glossy butter-yellow dome shade with a smooth cream ceramic base for a warm evening glow.',
    category: 'home',
    priceCents: 8900,
    compareAtCents: 11200,
    rating: 4.9,
    reviewCount: 203,
    imageUrl: '/products/lamp.png',
    stock: 14,
    badge: 'Popular',
    featured: true,
    createdAt: new Date('2026-01-22T00:00:00Z'),
  },
  {
    id: 'prod-pourover',
    name: 'Fluted Glass Pour-Over Set',
    description:
      'Ribbed borosilicate carafe with a warm wooden collar and matching matte stoneware dripper for slow, balanced morning coffee.',
    category: 'home',
    priceCents: 5800,
    compareAtCents: null,
    rating: 4.8,
    reviewCount: 176,
    imageUrl: '/products/pourover.png',
    stock: 28,
    badge: null,
    featured: false,
    createdAt: new Date('2026-01-24T00:00:00Z'),
  },
  {
    id: 'prod-throw',
    name: 'Stonewashed Linen Throw Blanket',
    description:
      'Airy, pre-washed European flax linen throw with soft hand-knotted fringe that drapes effortlessly over sofas and reading chairs.',
    category: 'home',
    priceCents: 7400,
    compareAtCents: 9200,
    rating: 4.7,
    reviewCount: 142,
    imageUrl: '/products/throw.png',
    stock: 20,
    badge: 'Save 20%',
    featured: false,
    createdAt: new Date('2026-01-26T00:00:00Z'),
  },
  {
    id: 'prod-bottle',
    name: 'Terra Insulated Water Bottle',
    description:
      'Double-wall vacuum-insulated 24 oz stainless steel bottle in matte terracotta with a leak-proof cream carry-loop lid.',
    category: 'wellness',
    priceCents: 3800,
    compareAtCents: null,
    rating: 4.8,
    reviewCount: 389,
    imageUrl: '/products/bottle.png',
    stock: 40,
    badge: 'Bestseller',
    featured: true,
    createdAt: new Date('2026-01-28T00:00:00Z'),
  },
  {
    id: 'prod-diffuser',
    name: 'Calm Pebble Ceramic Diffuser',
    description:
      'Whisper-quiet ultrasonic aroma diffuser sculpted from matte stone ceramic with auto shut-off and soft ambient mist.',
    category: 'wellness',
    priceCents: 5200,
    compareAtCents: 6800,
    rating: 4.6,
    reviewCount: 127,
    imageUrl: '/products/diffuser.png',
    stock: 19,
    badge: null,
    featured: false,
    createdAt: new Date('2026-01-30T00:00:00Z'),
  },
  {
    id: 'prod-serum',
    name: 'Citrus Glow Vitamin C Serum',
    description:
      'Lightweight brightening daily serum formulated with stabilized vitamin C, hyaluronic acid, and cold-pressed citrus extract.',
    category: 'wellness',
    priceCents: 4400,
    compareAtCents: null,
    rating: 4.7,
    reviewCount: 264,
    imageUrl: '/products/serum.png',
    stock: 32,
    badge: 'New',
    featured: false,
    createdAt: new Date('2026-02-01T00:00:00Z'),
  },
]

const globalForLocal = globalThis as unknown as {
  __cartzyLocalCarts?: Map<string, Map<string, number>>
}

function getCartStore(): Map<string, Map<string, number>> {
  if (!globalForLocal.__cartzyLocalCarts) {
    globalForLocal.__cartzyLocalCarts = new Map()
  }
  return globalForLocal.__cartzyLocalCarts
}

function getOrCreateCart(cartId: string): Map<string, number> {
  const store = getCartStore()
  let cart = store.get(cartId)
  if (!cart) {
    cart = new Map()
    store.set(cartId, cart)
  }
  return cart
}

export function localListProducts({
  category,
  q,
  sort = 'featured',
}: {
  category?: CategorySlug
  q?: string
  sort?: SortKey
}): ProductView[] {
  let items = [...LOCAL_PRODUCTS]

  if (category) {
    items = items.filter((p) => p.category === category)
  }

  if (q) {
    const term = q.toLowerCase()
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term),
    )
  }

  if (sort === 'price-asc') {
    items.sort((a, b) => a.priceCents - b.priceCents || a.name.localeCompare(b.name))
  } else if (sort === 'price-desc') {
    items.sort((a, b) => b.priceCents - a.priceCents || a.name.localeCompare(b.name))
  } else if (sort === 'rating') {
    items.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
  } else {
    items.sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) ||
        b.rating - a.rating ||
        a.name.localeCompare(b.name),
    )
  }

  return items
}

export function localGetProduct(id: string): ProductView | null {
  return LOCAL_PRODUCTS.find((p) => p.id === id) ?? null
}

export function localGetRelatedProducts(
  category: string,
  excludeId: string,
  limit = 4,
): ProductView[] {
  return LOCAL_PRODUCTS.filter((p) => p.category === category && p.id !== excludeId)
    .sort((a, b) => b.rating - a.rating || a.priceCents - b.priceCents)
    .slice(0, limit)
}

export function localGetCartView(cartId: string | null | undefined): CartView {
  if (!cartId) {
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

  const cart = getCartStore().get(cartId)
  const items: CartLine[] = []

  if (cart) {
    for (const [productId, quantity] of cart.entries()) {
      if (quantity <= 0) continue
      const product = localGetProduct(productId)
      if (!product) continue
      items.push({
        productId: product.id,
        name: product.name,
        imageUrl: product.imageUrl,
        unitPriceCents: product.priceCents,
        compareAtCents: product.compareAtCents,
        quantity,
        lineTotalCents: product.priceCents * quantity,
        stock: product.stock,
        maxQuantity: Math.min(product.stock, MAX_ITEM_QUANTITY),
      })
    }
  }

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

export function localAddCartItem(cartId: string, productId: string, quantity: number) {
  const product = localGetProduct(productId)
  if (!product) {
    return { ok: false as const, error: 'That product is no longer available.', status: 404 }
  }
  if (product.stock <= 0) {
    return { ok: false as const, error: `${product.name} is sold out.`, status: 409 }
  }

  const cart = getOrCreateCart(cartId)
  const nextQuantity = Math.min((cart.get(productId) ?? 0) + quantity, MAX_ITEM_QUANTITY)
  if (nextQuantity > product.stock) {
    return {
      ok: false as const,
      error: `Only ${product.stock} of ${product.name} left in stock.`,
      status: 409,
    }
  }

  cart.set(productId, nextQuantity)
  return { ok: true as const, cart: localGetCartView(cartId) }
}

export function localUpdateCartItem(cartId: string, productId: string, quantity: number) {
  if (quantity <= 0) {
    return localRemoveCartItem(cartId, productId)
  }

  const product = localGetProduct(productId)
  if (!product) {
    return { ok: false as const, error: 'That product is no longer available.', status: 404 }
  }
  if (quantity > product.stock) {
    return {
      ok: false as const,
      error:
        product.stock <= 0
          ? `${product.name} is sold out.`
          : `Only ${product.stock} of ${product.name} left in stock.`,
      status: 409,
    }
  }

  const cart = getOrCreateCart(cartId)
  if (!cart.has(productId)) {
    return { ok: false as const, error: 'That item is no longer in your cart.', status: 404 }
  }

  cart.set(productId, quantity)
  return { ok: true as const, cart: localGetCartView(cartId) }
}

export function localRemoveCartItem(cartId: string, productId: string) {
  const cart = getCartStore().get(cartId)
  if (cart) {
    cart.delete(productId)
  }
  return { ok: true as const, cart: localGetCartView(cartId) }
}
