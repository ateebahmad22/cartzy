'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react'
import { useAuth } from '@/components/auth-provider'
import { useCart } from '@/components/cart-provider'
import { formatPrice } from '@/lib/catalog'
import { BTN_DARK, FOCUS_RING } from '@/lib/ui'
import { cn } from '@/lib/utils'

export function CartDrawer() {
  const router = useRouter()
  const { user, openAuthModal } = useAuth()
  const {
    cart,
    count,
    error,
    isBusy,
    isLoading,
    isOpen,
    closeCart,
    updateItem,
    removeItem,
  } = useCart()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen && !dialog.open) {
      dialog.showModal()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  function handleCheckout() {
    closeCart()
    if (!user) {
      openAuthModal({ mode: 'login', next: '/checkout' })
      return
    }
    router.push('/checkout')
  }

  const hasItems = cart.items.length > 0
  const freeShipping = cart.shippingCents === 0 && hasItems
  const progress = hasItems
    ? Math.min(100, Math.round((cart.subtotalCents / cart.freeShippingThresholdCents) * 100))
    : 0

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-drawer-title"
      onClose={closeCart}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeCart()
      }}
      className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-dvh w-full max-w-md border-0 border-l border-border bg-card p-0 text-foreground shadow-2xl open:animate-drawer-in"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 bg-primary px-5 py-4">
          <h2 id="cart-drawer-title" className="flex items-center gap-2 text-lg font-extrabold text-ink">
            <ShoppingBag className="size-5" aria-hidden="true" />
            Your cart
            <span className="rounded-full bg-ink px-2 py-0.5 text-xs font-extrabold text-ink-foreground">
              {count}
            </span>
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className={cn(
              'grid size-9 place-items-center rounded-full bg-card/80 text-ink transition hover:bg-card',
              FOCUS_RING,
            )}
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm font-medium text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {!hasItems && !isLoading && (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center text-center">
              <span className="grid size-16 place-items-center rounded-full bg-brand-soft">
                <ShoppingBag className="size-7 text-ink" aria-hidden="true" />
              </span>
              <p className="mt-4 text-lg font-extrabold text-ink">Your cart is empty</p>
              <p className="mt-1 max-w-[240px] text-sm text-muted-foreground">
                Bright finds are waiting. Add something you love and it will show up here.
              </p>
              <Link href="/" onClick={closeCart} className={cn(BTN_DARK, 'mt-5')}>
                Browse products
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          )}

          {hasItems && (
            <ul className="divide-y divide-border">
              {cart.items.map((item) => (
                <li key={item.productId} className="flex gap-3 py-4 first:pt-0">
                  <Link
                    href={`/products/${item.productId}`}
                    onClick={closeCart}
                    className="relative size-[68px] shrink-0 overflow-hidden rounded-lg border border-border bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="68px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.productId}`}
                        onClick={closeCart}
                        className="line-clamp-2 text-sm font-bold leading-snug text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        disabled={isBusy}
                        aria-label={`Remove ${item.name} from cart`}
                        className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatPrice(item.unitPriceCents)} each
                    </p>
                    {item.quantity > item.stock && (
                      <p className="mt-1 text-xs font-semibold text-destructive">
                        Only {item.stock} left in stock — please lower the quantity.
                      </p>
                    )}
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex h-9 items-center rounded-lg border border-border bg-card">
                        <button
                          type="button"
                          onClick={() => updateItem(item.productId, item.quantity - 1)}
                          disabled={isBusy || item.quantity <= 1}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="grid size-9 place-items-center rounded-l-lg text-ink transition hover:bg-brand-soft disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                        >
                          <Minus className="size-3.5" aria-hidden="true" />
                        </button>
                        <span
                          className="w-8 text-center text-sm font-bold text-ink"
                          aria-label={`Quantity ${item.quantity}`}
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateItem(item.productId, item.quantity + 1)}
                          disabled={isBusy || item.quantity >= item.maxQuantity}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="grid size-9 place-items-center rounded-r-lg text-ink transition hover:bg-brand-soft disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                        >
                          <Plus className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="text-sm font-extrabold text-ink">
                        {formatPrice(item.lineTotalCents)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {hasItems && (
          <div className="border-t border-border bg-card px-5 pb-5 pt-4">
            <div className="rounded-xl bg-brand-soft p-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                {freeShipping ? (
                  <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden="true" />
                ) : (
                  <Truck className="size-4 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {freeShipping
                    ? 'You’ve unlocked free shipping.'
                    : `Add ${formatPrice(cart.freeShippingRemainingCents)} more for free shipping.`}
                </span>
              </div>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10"
                role="progressbar"
                aria-label="Progress toward free shipping"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
              >
                <div
                  className={cn(
                    'h-full rounded-full transition-all duration-500',
                    freeShipping ? 'bg-success' : 'bg-primary-hover',
                  )}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <dl className="mt-4 space-y-1.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="font-semibold text-ink">{formatPrice(cart.subtotalCents)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Shipping</dt>
                <dd className="font-semibold text-ink">
                  {freeShipping ? 'Free' : formatPrice(cart.shippingCents)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2 text-base">
                <dt className="font-bold text-ink">Total</dt>
                <dd className="font-extrabold text-ink">{formatPrice(cart.totalCents)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleCheckout}
              disabled={isBusy}
              className={cn(BTN_DARK, 'mt-4 w-full')}
            >
              Checkout
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3.5" aria-hidden="true" />
              Secure checkout powered by Stripe
            </p>
          </div>
        )}
      </div>
    </dialog>
  )
}
