import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ShoppingBag } from 'lucide-react'
import { CheckoutClient } from '@/components/checkout-client'
import { getSession } from '@/lib/auth'
import { getCartView } from '@/lib/cart'
import { CART_COOKIE } from '@/lib/cookies'
import { BTN_DARK, CONTAINER } from '@/lib/ui'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Complete your Cartzy order with secure Stripe checkout.',
}

export default async function CheckoutPage() {
  const session = await getSession()
  if (!session) {
    redirect('/login?next=%2Fcheckout')
  }

  const cookieStore = await cookies()
  const cart = await getCartView(cookieStore.get(CART_COOKIE)?.value)

  return (
    <main className={cn(CONTAINER, 'py-8 sm:py-10')}>
      <header className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
            Almost there
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-[-0.02em] text-ink">Checkout</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Signed in as <span className="font-semibold text-ink">{session.user.email}</span>
          </p>
        </div>
        <Link
          href="/orders"
          className="w-fit rounded-sm text-sm font-bold text-ink underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          View my orders
        </Link>
      </header>

      {cart.items.length > 0 ? (
        <CheckoutClient
          cart={cart}
          user={{ name: session.user.name ?? '', email: session.user.email }}
        />
      ) : (
        <div className="flex flex-col items-center rounded-2xl border border-border bg-card px-6 py-14 text-center shadow-sm">
          <span className="grid size-16 place-items-center rounded-full bg-brand-soft">
            <ShoppingBag className="size-7 text-ink" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-xl font-extrabold text-ink">Your cart is empty</h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Add a few bright finds to your cart and come back here to check out securely.
          </p>
          <Link href="/" className={cn(BTN_DARK, 'mt-5')}>
            Browse products
          </Link>
        </div>
      )}
    </main>
  )
}
