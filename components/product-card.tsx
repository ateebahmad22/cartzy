'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Loader2, ShoppingCart } from 'lucide-react'
import { PriceBlock } from '@/components/price-block'
import { RatingBadge } from '@/components/rating-badge'
import { useCart } from '@/components/cart-provider'
import { categoryLabel, isCategorySlug } from '@/lib/catalog'
import type { ProductView } from '@/lib/product-types'
import { cn } from '@/lib/utils'

export function ProductCard({ product }: { product: ProductView }) {
  const { addItem, isBusy } = useCart()
  const [pending, setPending] = useState(false)
  const outOfStock = product.stock <= 0
  const productHref = `/products/${product.id}`
  const category = isCategorySlug(product.category) ? categoryLabel(product.category) : product.category

  async function handleAddToCart() {
    if (pending || outOfStock) return
    setPending(true)
    try {
      await addItem(product.id, 1)
    } finally {
      setPending(false)
    }
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(17,24,39,0.04)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(17,24,39,0.28)]">
      <div className="relative aspect-square overflow-hidden bg-brand-soft">
        <Link
          href={productHref}
          tabIndex={-1}
          aria-hidden="true"
          className="absolute inset-0 block"
        >
          <Image
            src={product.imageUrl}
            alt=""
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
            className="object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
          />
        </Link>
        {product.badge && (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-card/95 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-ink shadow-sm">
            {product.badge}
          </span>
        )}
        {outOfStock && (
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold text-ink-foreground">
            Sold out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
          {category}
        </p>
        <h3 className="text-[15px] font-semibold leading-snug text-ink">
          <Link
            href={productHref}
            className="line-clamp-2 min-h-[2.6em] rounded-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
          >
            {product.name}
          </Link>
        </h3>
        <RatingBadge rating={product.rating} reviewCount={product.reviewCount} />
        <PriceBlock priceCents={product.priceCents} compareAtCents={product.compareAtCents} />
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={outOfStock || pending || isBusy}
          aria-label={outOfStock ? `${product.name} is sold out` : `Add ${product.name} to cart`}
          aria-busy={pending}
          className={cn(
            'mt-auto inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-bold text-primary-foreground transition duration-150 hover:bg-primary-hover active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-card',
          )}
        >
          {pending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <ShoppingCart className="size-4" aria-hidden="true" />
          )}
          {pending ? 'Adding…' : outOfStock ? 'Sold out' : 'Add to cart'}
        </button>
      </div>
    </article>
  )
}
