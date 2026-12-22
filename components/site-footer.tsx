import Link from 'next/link'
import { Lock, RotateCcw, Truck } from 'lucide-react'
import { Logo } from '@/components/logo'
import { CONTAINER } from '@/lib/ui'
import { PRODUCT_CATEGORIES } from '@/lib/catalog'
import { cn } from '@/lib/utils'

const linkClass = cn(
  'w-fit rounded-sm text-sm text-ink-foreground/75 transition hover:text-ink-foreground',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-ink',
)

const PAYMENT_METHODS = ['Visa', 'Mastercard', 'Amex', 'Discover', 'Link']

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-16 bg-ink text-ink-foreground">
      <div className={cn(CONTAINER, 'grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_0.8fr_1fr]')}>
        <div>
          <Logo tone="dark" href="/" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-foreground/70">
            Bright everyday finds in tech, style, home and wellness. Honest prices, quick
            shipping and checkout you can trust.
          </p>
          <p className="mt-3 text-sm font-bold text-primary">Shop smart, pay secure.</p>
          <ul className="mt-5 space-y-2 text-sm text-ink-foreground/70">
            <li className="flex items-center gap-2">
              <Truck className="size-4 text-primary" aria-hidden="true" />
              Free shipping on orders over $75
            </li>
            <li className="flex items-center gap-2">
              <RotateCcw className="size-4 text-primary" aria-hidden="true" />
              30-day easy returns
            </li>
            <li className="flex items-center gap-2">
              <Lock className="size-4 text-primary" aria-hidden="true" />
              Payments secured by Stripe
            </li>
          </ul>
        </div>

        <nav aria-label="Shop categories">
          <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-ink-foreground/50">
            Shop
          </h2>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link href="/" className={linkClass}>
                All products
              </Link>
            </li>
            {PRODUCT_CATEGORIES.map((category) => (
              <li key={category.slug}>
                <Link href={`/?category=${category.slug}`} className={linkClass}>
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Help and support">
          <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-ink-foreground/50">
            Help
          </h2>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link href="/help" className={linkClass}>
                Help center
              </Link>
            </li>
            <li>
              <Link href="/help#shipping" className={linkClass}>
                Shipping &amp; delivery
              </Link>
            </li>
            <li>
              <Link href="/help#returns" className={linkClass}>
                Returns
              </Link>
            </li>
            <li>
              <Link href="/help#payment" className={linkClass}>
                Payment &amp; security
              </Link>
            </li>
            <li>
              <Link href="/orders" className={linkClass}>
                Track an order
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-ink-foreground/50">
            Payment
          </h2>
          <p className="mt-4 text-sm text-ink-foreground/70">
            Every payment runs through Stripe over an encrypted connection. Card details never
            touch our servers.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Accepted payment methods">
            {PAYMENT_METHODS.map((method) => (
              <li
                key={method}
                className="rounded-md border border-ink-foreground/15 bg-ink-foreground/5 px-2.5 py-1 text-xs font-bold text-ink-foreground/85"
              >
                {method}
              </li>
            ))}
          </ul>
          <p className="mt-4 inline-flex items-center gap-2 text-xs text-ink-foreground/60">
            <Lock className="size-3.5" aria-hidden="true" />
            Secure checkout by Stripe
          </p>
        </div>
      </div>

      <div className="border-t border-ink-foreground/10">
        <div
          className={cn(
            CONTAINER,
            'flex flex-col gap-2 py-5 text-xs text-ink-foreground/55 sm:flex-row sm:items-center sm:justify-between',
          )}
        >
          <p>© {year} Cartzy. All rights reserved.</p>
          <p>Prices in USD. Free shipping applies to orders of $75 or more.</p>
        </div>
      </div>
    </footer>
  )
}
