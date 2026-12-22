import 'server-only'
import { and, asc, desc, eq, ilike, ne, or, type SQL } from 'drizzle-orm'
import { db, isDatabaseConfigured } from './db'
import { products, type ProductRow } from './db/schema'
import {
  localGetProduct,
  localGetRelatedProducts,
  localListProducts,
} from './local-store'
import type { CategorySlug, SortKey } from './catalog'
import type { ProductView } from './product-types'

export type Product = ProductView

function toProduct(row: ProductRow): ProductView {
  return { ...row, rating: Number(row.rating) }
}

export type ProductQuery = {
  category?: CategorySlug
  q?: string
  sort?: SortKey
}

export async function listProducts({ category, q, sort = 'featured' }: ProductQuery): Promise<Product[]> {
  if (!isDatabaseConfigured) {
    return localListProducts({ category, q, sort })
  }
  const conditions: SQL[] = []

  if (category) {
    conditions.push(eq(products.category, category))
  }

  if (q) {
    const escaped = q.replace(/[\\%_]/g, (match) => `\\${match}`)
    const pattern = `%${escaped}%`
    const search = or(
      ilike(products.name, pattern),
      ilike(products.description, pattern),
      ilike(products.category, pattern),
    )
    if (search) conditions.push(search)
  }

  const orderBy =
    sort === 'price-asc'
      ? [asc(products.priceCents), asc(products.name)]
      : sort === 'price-desc'
        ? [desc(products.priceCents), asc(products.name)]
        : sort === 'rating'
          ? [desc(products.rating), desc(products.reviewCount)]
          : [desc(products.featured), desc(products.rating), asc(products.name)]

  const rows = await db
    .select()
    .from(products)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(...orderBy)
    .limit(60)

  return rows.map(toProduct)
}

export async function getProduct(id: string): Promise<Product | null> {
  if (!isDatabaseConfigured) {
    return localGetProduct(id)
  }
  const [row] = await db.select().from(products).where(eq(products.id, id)).limit(1)
  return row ? toProduct(row) : null
}

export async function getRelatedProducts(
  category: string,
  excludeId: string,
  limit = 4,
): Promise<Product[]> {
  if (!isDatabaseConfigured) {
    return localGetRelatedProducts(category, excludeId, limit)
  }
  const rows = await db
    .select()
    .from(products)
    .where(and(eq(products.category, category), ne(products.id, excludeId)))
    .orderBy(desc(products.rating), asc(products.priceCents))
    .limit(limit)
  return rows.map(toProduct)
}
