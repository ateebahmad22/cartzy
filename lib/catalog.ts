export const PRODUCT_CATEGORIES = [
  { slug: 'tech', label: 'Tech', blurb: 'Audio, wearables and everyday gadgets.' },
  { slug: 'style', label: 'Style', blurb: 'Bags, eyewear and easy everyday pieces.' },
  { slug: 'home', label: 'Home', blurb: 'Small comforts for slower mornings.' },
  { slug: 'wellness', label: 'Wellness', blurb: 'Simple rituals for feeling good.' },
] as const

export type CategorySlug = (typeof PRODUCT_CATEGORIES)[number]['slug']

export const CATEGORY_SLUGS: CategorySlug[] = PRODUCT_CATEGORIES.map((category) => category.slug)

export function isCategorySlug(value: unknown): value is CategorySlug {
  return typeof value === 'string' && (CATEGORY_SLUGS as string[]).includes(value)
}

export function categoryLabel(slug: CategorySlug): string {
  return PRODUCT_CATEGORIES.find((category) => category.slug === slug)?.label ?? slug
}

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top rated' },
] as const

export type SortKey = (typeof SORT_OPTIONS)[number]['value']

export function isSortKey(value: unknown): value is SortKey {
  return typeof value === 'string' && SORT_OPTIONS.some((option) => option.value === value)
}

export const FREE_SHIPPING_THRESHOLD_CENTS = 7500
export const STANDARD_SHIPPING_CENTS = 699
export const MAX_ITEM_QUANTITY = 10
export const CURRENCY = 'usd'

export function shippingForSubtotal(subtotalCents: number): number {
  if (subtotalCents <= 0) return 0
  return subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : STANDARD_SHIPPING_CENTS
}

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
})

export function formatPrice(cents: number): string {
  return priceFormatter.format(cents / 100)
}

export function discountPercent(priceCents: number, compareAtCents: number | null): number {
  if (!compareAtCents || compareAtCents <= priceCents) return 0
  return Math.round((1 - priceCents / compareAtCents) * 100)
}

export function sanitizeSearchQuery(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value.replace(/\s+/g, ' ').trim().slice(0, 80)
}
