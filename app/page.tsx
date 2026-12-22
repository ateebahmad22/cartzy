import Link from 'next/link'
import { Search } from 'lucide-react'
import { CategoryStrip } from '@/components/category-strip'
import { HeroBanner } from '@/components/hero-banner'
import { ProductGrid } from '@/components/product-grid'
import { SortSelect } from '@/components/sort-select'
import {
  PRODUCT_CATEGORIES,
  categoryLabel,
  isCategorySlug,
  isSortKey,
  sanitizeSearchQuery,
  type CategorySlug,
  type SortKey,
} from '@/lib/catalog'
import { listProducts } from '@/lib/products'
import { BTN_DARK, CONTAINER } from '@/lib/ui'
import { cn } from '@/lib/utils'

type SearchParams = Promise<{
  category?: string | string[]
  q?: string | string[]
  sort?: string | string[]
}>

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const rawCategory = firstValue(params.category)
  const rawSort = firstValue(params.sort)
  const rawQuery = firstValue(params.q)

  const category: CategorySlug | undefined = isCategorySlug(rawCategory) ? rawCategory : undefined
  const sort: SortKey = isSortKey(rawSort) ? rawSort : 'featured'
  const q = sanitizeSearchQuery(rawQuery)
  const showHero = !q && !category

  const products = await listProducts({ category, q: q || undefined, sort })

  const categoryMeta = category
    ? PRODUCT_CATEGORIES.find((item) => item.slug === category)
    : undefined
  const heading = q
    ? `Results for “${q}”`
    : category
      ? categoryLabel(category)
      : 'All products'
  const subcopy = q
    ? `${products.length} ${products.length === 1 ? 'match' : 'matches'} in our catalog.`
    : category
      ? categoryMeta?.blurb ?? 'Hand-picked finds for everyday life.'
      : 'Hand-picked finds across tech, style, home and wellness — all at bright prices.'

  return (
    <main>
      <CategoryStrip activeCategory={category} q={q || undefined} sort={sort} />

      {showHero && <HeroBanner />}

      <section
        id="products"
        aria-labelledby="products-heading"
        className={cn(CONTAINER, showHero ? 'py-10 sm:py-12' : 'py-8 sm:py-10')}
      >
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
              Shop
            </p>
            <h2
              id="products-heading"
              className="mt-1 text-balance text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
            >
              {heading}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">{subcopy}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-muted-foreground" aria-live="polite">
              {products.length} {products.length === 1 ? 'product' : 'products'}
            </span>
            <SortSelect value={sort} category={category} q={q || undefined} />
          </div>
        </div>

        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-brand-soft">
              <Search className="size-6 text-ink" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-xl font-extrabold text-ink">No matches found</h3>
            <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
              {q
                ? `We couldn't find anything for “${q}”. Try a different search or browse the full catalog.`
                : 'Nothing is listed here right now. Try another category or browse the full catalog.'}
            </p>
            <Link href="/" className={cn(BTN_DARK, 'mt-5')}>
              Browse all products
            </Link>
          </div>
        )}
      </section>
    </main>
  )
}
