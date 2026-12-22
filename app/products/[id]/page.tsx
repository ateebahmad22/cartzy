import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight, RotateCcw, ShieldCheck, Truck } from 'lucide-react'
import { AddToCartPanel } from '@/components/add-to-cart-panel'
import { PriceBlock } from '@/components/price-block'
import { ProductGrid } from '@/components/product-grid'
import { RatingBadge } from '@/components/rating-badge'
import { categoryLabel, isCategorySlug } from '@/lib/catalog'
import { getProduct, getRelatedProducts } from '@/lib/products'
import { CONTAINER } from '@/lib/ui'
import { cn } from '@/lib/utils'

type ProductPageProps = {
  params: Promise<{ id: string }>
}

const TRUST_POINTS = [
  { icon: Truck, label: 'Free shipping on orders over $75' },
  { icon: RotateCcw, label: '30-day returns on unused items' },
  { icon: ShieldCheck, label: 'Secure checkout powered by Stripe' },
]

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params
  const product = await getProduct(id)

  if (!product) {
    return { title: 'Product not found' }
  }

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: `${product.name} · Cartzy`,
      description: product.description,
      images: [{ url: product.imageUrl }],
    },
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params
  const product = await getProduct(id)

  if (!product) {
    notFound()
  }

  const related = await getRelatedProducts(product.category, product.id, 4)
  const category = isCategorySlug(product.category) ? categoryLabel(product.category) : product.category
  const categoryHref = isCategorySlug(product.category)
    ? `/?category=${product.category}`
    : '/'

  return (
    <main className={cn(CONTAINER, 'py-6 sm:py-10')}>
      <nav aria-label="Breadcrumb" className="mb-5">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <li>
            <Link
              href="/"
              className="rounded-sm font-medium hover:text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-4" />
          </li>
          <li>
            <Link
              href={categoryHref}
              className="rounded-sm font-medium hover:text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              {category}
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-4" />
          </li>
          <li aria-current="page" className="line-clamp-1 font-semibold text-ink">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="grid gap-6 md:grid-cols-2 md:items-start md:gap-8 lg:gap-10">
        <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-brand-soft shadow-sm">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
          {product.badge && (
            <span className="absolute left-4 top-4 rounded-full bg-card/95 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide text-ink shadow-sm">
              {product.badge}
            </span>
          )}
          {product.stock <= 0 && (
            <span className="absolute bottom-4 left-4 rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-ink-foreground">
              Sold out
            </span>
          )}
        </div>

        <div className="lg:py-2">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={categoryHref}
              className="rounded-full bg-brand-soft px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-ink transition hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              {category}
            </Link>
            {product.featured && (
              <span className="rounded-full border border-primary-hover/50 px-3 py-1 text-xs font-bold text-ink">
                Customer favorite
              </span>
            )}
          </div>

          <h1 className="mt-3 text-balance text-3xl font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <RatingBadge rating={product.rating} reviewCount={product.reviewCount} />
          </div>

          <PriceBlock
            priceCents={product.priceCents}
            compareAtCents={product.compareAtCents}
            size="lg"
            className="mt-4"
          />

          <p className="mt-4 text-pretty leading-relaxed text-foreground/80">{product.description}</p>

          <AddToCartPanel
            productId={product.id}
            productName={product.name}
            stock={product.stock}
          />

          <ul className="mt-7 grid gap-2.5 border-t border-border pt-5 text-sm text-foreground/80">
            {TRUST_POINTS.map((point) => (
              <li key={point.label} className="flex items-center gap-2.5">
                <point.icon className="size-[18px] shrink-0 text-ink" aria-hidden="true" />
                <span>{point.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="mt-14 sm:mt-16">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
                Keep exploring
              </p>
              <h2
                id="related-heading"
                className="mt-1 text-2xl font-extrabold tracking-tight text-ink"
              >
                You might also like
              </h2>
            </div>
            <Link
              href={categoryHref}
              className="rounded-sm text-sm font-bold text-ink underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              More in {category}
            </Link>
          </div>
          <ProductGrid products={related} />
        </section>
      )}
    </main>
  )
}
