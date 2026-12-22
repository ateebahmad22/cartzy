import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Package, RotateCcw, ShieldCheck, Truck, type LucideIcon } from 'lucide-react'
import { BTN_DARK, CONTAINER } from '@/lib/ui'
import { FREE_SHIPPING_THRESHOLD_CENTS, STANDARD_SHIPPING_CENTS, formatPrice } from '@/lib/catalog'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Help center',
  description:
    'Answers about Cartzy shipping, delivery times, returns, payments and tracking your orders.',
}

type HelpSection = {
  id: string
  icon: LucideIcon
  title: string
  intro: string
  points: string[]
}

const SECTIONS: HelpSection[] = [
  {
    id: 'shipping',
    icon: Truck,
    title: 'Shipping & delivery',
    intro: 'Simple, trackable delivery on every order.',
    points: [
      `Standard shipping is ${formatPrice(STANDARD_SHIPPING_CENTS)} and free on orders of ${formatPrice(FREE_SHIPPING_THRESHOLD_CENTS)} or more.`,
      'Orders are packed and handed to the carrier within 1–2 business days.',
      'Standard delivery usually arrives 3–6 business days after dispatch.',
      'You can see your order status and items any time from My orders.',
    ],
  },
  {
    id: 'returns',
    icon: RotateCcw,
    title: 'Returns',
    intro: 'Changed your mind? You have 30 days.',
    points: [
      'Unused items in their original packaging can be returned within 30 days of delivery.',
      'For hygiene reasons, opened wellness and skincare products cannot be returned unless faulty.',
      'Refunds go back to the original payment method once the return is inspected.',
    ],
  },
  {
    id: 'payment',
    icon: ShieldCheck,
    title: 'Payment & security',
    intro: 'Your card details stay with Stripe, never with us.',
    points: [
      'Checkout runs on Stripe’s embedded payment form over an encrypted connection.',
      'Cartzy never sees or stores your full card number.',
      'Prices, discounts and shipping are recalculated on our server before payment starts.',
      'An order is only marked paid after Stripe confirms the exact amount and currency.',
    ],
  },
  {
    id: 'orders',
    icon: Package,
    title: 'Orders & tracking',
    intro: 'Everything about an order lives in one place.',
    points: [
      'Sign in and open My orders to see every order and its payment status.',
      'If a payment session expired, open the unpaid order and choose Start secure payment to finish it.',
      'Paid orders show a confirmation banner and a full receipt breakdown on the order page.',
    ],
  },
]

export default function HelpPage() {
  return (
    <main className={cn(CONTAINER, 'max-w-4xl py-8 sm:py-12')}>
      <header className="max-w-2xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
          Support
        </p>
        <h1 className="mt-1 text-balance text-3xl font-extrabold tracking-[-0.02em] text-ink sm:text-4xl">
          How can we help?
        </h1>
        <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">
          Quick answers about shipping, returns, payments and finding your orders. Still stuck?
          Email us at{' '}
          <a
            href="mailto:support@cartzy.shop"
            className="font-bold text-ink underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            support@cartzy.shop
          </a>
          .
        </p>
      </header>

      <nav aria-label="Help topics" className="mt-6 flex flex-wrap gap-2">
        {SECTIONS.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-bold text-ink transition hover:border-primary-hover hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
          >
            <section.icon className="size-4" aria-hidden="true" />
            {section.title}
          </a>
        ))}
      </nav>

      <div className="mt-6 space-y-5">
        {SECTIONS.map((section) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-heading`}
            className="scroll-mt-24 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-soft">
                <section.icon className="size-5 text-ink" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id={`${section.id}-heading`}
                  className="text-xl font-extrabold tracking-tight text-ink"
                >
                  {section.title}
                </h2>
                <p className="mt-0.5 text-sm text-muted-foreground">{section.intro}</p>
              </div>
            </div>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-foreground/80 marker:text-primary-hover">
              {section.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-8 flex flex-col items-start gap-3 rounded-2xl bg-ink p-6 text-ink-foreground sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-base font-extrabold">Ready to find something bright?</p>
          <p className="mt-0.5 text-sm text-ink-foreground/70">
            Free shipping over {formatPrice(FREE_SHIPPING_THRESHOLD_CENTS)} and secure checkout.
          </p>
        </div>
        <Link href="/" className={cn(BTN_DARK, 'bg-primary text-primary-foreground hover:bg-primary-hover')}>
          Browse products
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </main>
  )
}
