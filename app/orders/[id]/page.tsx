import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  MapPin,
  ShieldCheck,
} from 'lucide-react'
import { OrderPayment } from '@/components/order-payment'
import { OrderStatusBadge } from '@/components/order-status-badge'
import { RestartPaymentButton } from '@/components/restart-payment-button'
import { getSession } from '@/lib/auth'
import { formatPrice } from '@/lib/catalog'
import { formatOrderDate, formatOrderDateTime } from '@/lib/order-status'
import {
  getPendingPaymentSession,
  verifyOrderPayment,
  type OrderWithItems,
} from '@/lib/orders'
import { CONTAINER } from '@/lib/ui'
import { cn } from '@/lib/utils'

type OrderPageProps = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: OrderPageProps): Promise<Metadata> {
  const { id } = await params
  return {
    title: `Order ${id}`,
    description: 'View your Cartzy order status, items and delivery details.',
    robots: { index: false, follow: false },
  }
}

function LineItem({ item }: { item: OrderWithItems['items'][number] }) {
  return (
    <li className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <Link
        href={`/products/${item.productId}`}
        className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-border bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
      >
        <Image src={item.imageUrl} alt={item.name} fill sizes="64px" className="object-cover" />
      </Link>
      <div className="min-w-0 flex-1">
        <Link
          href={`/products/${item.productId}`}
          className="line-clamp-2 text-sm font-bold leading-snug text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          {item.name}
        </Link>
        <p className="mt-1 text-xs text-muted-foreground">
          Qty {item.quantity} · {formatPrice(item.unitPriceCents)} each
        </p>
      </div>
      <span className="text-sm font-extrabold text-ink">{formatPrice(item.lineTotalCents)}</span>
    </li>
  )
}

export default async function OrderDetailPage({ params }: OrderPageProps) {
  const { id } = await params
  const session = await getSession()

  if (!session) {
    redirect(`/login?next=${encodeURIComponent(`/orders/${id}`)}`)
  }

  if (!/^CZ-[A-Z0-9]{4,16}$/.test(id)) {
    notFound()
  }

  const data = await verifyOrderPayment(id, session.user.id)
  if (!data) {
    notFound()
  }

  const { order, items } = data
  const isPaid = order.status === 'paid'
  const isPending = order.status === 'pending'
  const paymentSession = isPending ? await getPendingPaymentSession(order) : null
  const canPayNow =
    isPending &&
    paymentSession?.sessionStatus === 'open' &&
    Boolean(paymentSession.clientSecret) &&
    Boolean(order.stripeSessionId)
  const isProcessing = isPending && paymentSession?.sessionStatus === 'complete' && !canPayNow

  return (
    <main className={cn(CONTAINER, 'max-w-5xl py-8 sm:py-10')}>
      <nav aria-label="Breadcrumb" className="mb-4">
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-muted-foreground transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to my orders
        </Link>
      </nav>

      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
            Order details
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-[-0.02em] text-ink">
            Order {order.id}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Placed {formatOrderDate(order.createdAt)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </header>

      {isPaid && (
        <section
          aria-label="Payment confirmed"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-success/25 bg-success/10 p-5"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-card">
            <CheckCircle2 className="size-6 text-success" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-ink">Payment confirmed — thank you!</h2>
            <p className="mt-0.5 text-sm text-ink/75">
              Your order is confirmed and being prepared. Keep this page handy for your order
              details.
            </p>
          </div>
        </section>
      )}

      {isPending && canPayNow && paymentSession?.clientSecret && order.stripeSessionId && (
        <section
          aria-labelledby="complete-payment-heading"
          className="mb-6 rounded-2xl border border-primary-hover/50 bg-brand-soft p-5 sm:p-6"
        >
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary">
              <CreditCard className="size-5 text-ink" aria-hidden="true" />
            </span>
            <div>
              <h2 id="complete-payment-heading" className="text-lg font-extrabold text-ink">
                Complete your payment
              </h2>
              <p className="mt-0.5 text-sm text-ink/75">
                Your order is reserved. Finish paying below to confirm it — you&apos;ll only be
                charged when you submit payment.
              </p>
            </div>
          </div>
          <div className="mt-5">
            <OrderPayment
              orderId={order.id}
              sessionId={order.stripeSessionId}
              clientSecret={paymentSession.clientSecret}
            />
          </div>
        </section>
      )}

      {isPending && isProcessing && (
        <section
          aria-label="Payment processing"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-primary-hover/50 bg-brand-soft p-5"
        >
          <Clock className="mt-0.5 size-5 shrink-0 text-ink" aria-hidden="true" />
          <div>
            <h2 className="text-base font-extrabold text-ink">Payment is processing</h2>
            <p className="mt-0.5 text-sm text-ink/75">
              Stripe is still clearing your payment. Refresh this page in a moment and we&apos;ll
              update your order as soon as it confirms.
            </p>
          </div>
        </section>
      )}

      {isPending && !canPayNow && !isProcessing && (
        <section
          aria-labelledby="payment-incomplete-heading"
          className="mb-6 rounded-2xl border border-primary-hover/50 bg-brand-soft p-5 sm:p-6"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-ink" aria-hidden="true" />
            <div>
              <h2 id="payment-incomplete-heading" className="text-base font-extrabold text-ink">
                Payment wasn&apos;t completed
              </h2>
              <p className="mt-0.5 text-sm text-ink/75">
                Your order is saved, but the payment session has expired. Start a new secure
                payment below to confirm it.
              </p>
            </div>
          </div>
          <div className="mt-4">
            <RestartPaymentButton orderId={order.id} />
          </div>
        </section>
      )}

      {!isPaid && !isPending && (
        <section className="mb-6 flex items-start gap-3 rounded-2xl border border-border bg-card p-5">
          <AlertCircle className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm text-ink/75">
            This order is {order.status}. If you think that&apos;s a mistake, please start a new
            order from your cart.
          </p>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <section
          aria-labelledby="order-items-heading"
          className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <h2 id="order-items-heading" className="text-base font-extrabold text-ink">
            Items in this order
          </h2>
          <ul className="mt-3 divide-y divide-border">
            {items.map((item) => (
              <LineItem key={item.id} item={item} />
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-semibold text-ink">{formatPrice(order.subtotalCents)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd className="font-semibold text-ink">
                {order.shippingCents === 0 ? 'Free' : formatPrice(order.shippingCents)}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-2 text-base">
              <dt className="font-bold text-ink">Total</dt>
              <dd className="font-extrabold text-ink">{formatPrice(order.totalCents)}</dd>
            </div>
          </dl>
        </section>

        <aside className="space-y-4">
          <section
            aria-labelledby="delivery-heading"
            className="rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            <h2
              id="delivery-heading"
              className="flex items-center gap-2 text-base font-extrabold text-ink"
            >
              <MapPin className="size-4" aria-hidden="true" />
              Delivery details
            </h2>
            <address className="mt-3 space-y-0.5 text-sm not-italic leading-relaxed text-foreground/80">
              <p className="font-bold text-ink">{order.customerName}</p>
              <p>{order.addressLine1}</p>
              {order.addressLine2 && <p>{order.addressLine2}</p>}
              <p>
                {order.city}, {order.state} {order.postalCode}
              </p>
              <p>{order.country}</p>
              {order.phone && <p className="pt-1 text-muted-foreground">{order.phone}</p>}
              <p className="pt-1 break-all text-muted-foreground">{order.email}</p>
            </address>
          </section>

          <section
            aria-labelledby="payment-heading"
            className="rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            <h2
              id="payment-heading"
              className="flex items-center gap-2 text-base font-extrabold text-ink"
            >
              <ShieldCheck className="size-4" aria-hidden="true" />
              Payment
            </h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <OrderStatusBadge status={order.status} />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">{isPaid ? 'Amount paid' : 'Amount due'}</dt>
                <dd className="font-extrabold text-ink">{formatPrice(order.totalCents)}</dd>
              </div>
              {order.paidAt && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Paid on</dt>
                  <dd className="text-right font-semibold text-ink">
                    {formatOrderDateTime(order.paidAt)}
                  </dd>
                </div>
              )}
            </dl>
            <p className="mt-4 flex items-center gap-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
              <Lock className="size-3.5" aria-hidden="true" />
              Secured and processed by Stripe
            </p>
          </section>
        </aside>
      </div>
    </main>
  )
}
