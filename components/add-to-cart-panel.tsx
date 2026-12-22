'use client'

import { useState } from 'react'
import { CheckCircle2, Loader2, Minus, Plus, ShoppingCart } from 'lucide-react'
import { useCart } from '@/components/cart-provider'
import { BTN_PRIMARY } from '@/lib/ui'
import { cn } from '@/lib/utils'

export function AddToCartPanel({
  productId,
  productName,
  stock,
}: {
  productId: string
  productName: string
  stock: number
}) {
  const { addItem, isBusy } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [pending, setPending] = useState(false)

  const maxQuantity = Math.max(0, Math.min(stock, 10))
  const safeQuantity = maxQuantity > 0 ? Math.min(Math.max(quantity, 1), maxQuantity) : 0
  const outOfStock = maxQuantity <= 0

  async function handleAdd() {
    if (pending || outOfStock) return
    setPending(true)
    try {
      await addItem(productId, safeQuantity)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="mt-6">
      <p className="flex items-center gap-2 text-sm font-semibold">
        {outOfStock ? (
          <>
            <span className="size-2 rounded-full bg-destructive" aria-hidden="true" />
            <span className="text-destructive">Sold out — check back soon</span>
          </>
        ) : stock <= 5 ? (
          <>
            <span className="size-2 rounded-full bg-destructive" aria-hidden="true" />
            <span className="text-destructive">Only {stock} left in stock — order soon</span>
          </>
        ) : (
          <>
            <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
            <span className="text-rating">In stock · ships in 1–2 business days</span>
          </>
        )}
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        {!outOfStock && (
          <div className="flex h-12 items-center rounded-xl border border-border bg-card">
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.max(1, Math.min(value, maxQuantity) - 1))}
              disabled={safeQuantity <= 1 || pending || isBusy}
              aria-label="Decrease quantity"
              className="grid h-12 w-12 place-items-center rounded-l-xl text-ink transition hover:bg-brand-soft disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              <Minus className="size-4" aria-hidden="true" />
            </button>
            <span
              className="w-10 text-center text-base font-extrabold text-ink"
              aria-live="polite"
              aria-label={`Quantity ${safeQuantity}`}
            >
              {safeQuantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.min(maxQuantity, Math.max(value, 1) + 1))}
              disabled={safeQuantity >= maxQuantity || pending || isBusy}
              aria-label="Increase quantity"
              className="grid h-12 w-12 place-items-center rounded-r-xl text-ink transition hover:bg-brand-soft disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              <Plus className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock || pending || isBusy}
          aria-label={outOfStock ? `${productName} is sold out` : `Add ${productName} to cart`}
          aria-busy={pending}
          className={cn(BTN_PRIMARY, 'h-12 flex-1 px-6 text-base')}
        >
          {pending ? (
            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
          ) : (
            <ShoppingCart className="size-5" aria-hidden="true" />
          )}
          {pending ? 'Adding to cart…' : outOfStock ? 'Sold out' : 'Add to cart'}
        </button>
      </div>
      {!outOfStock && (
        <p className="mt-2.5 text-xs text-muted-foreground">
          Limit {maxQuantity} per order. Free shipping on orders over $75.
        </p>
      )}
    </div>
  )
}
