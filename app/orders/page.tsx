import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowRight, Package } from 'lucide-react'
import { OrderStatusBadge } from '@/components/order-status-badge'
import { getSession } from '@/lib/auth'
import { formatPrice } from '@/lib/catalog'
import { formatOrderDate } from '@/lib/order-status'
import { listOrdersForUser } from '@/lib/orders'
import { BTN_DARK, BTN_OUTLINE, CONTAINER } from '@/lib/ui'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'My orders',
  description: 'View your Cartzy order history, payment status and order details.',
}

export default async function OrdersPage() {
  const session = await getSession()
  if (!session) {
    redirect('/login?next=%2Forders')
  }

  const orderList = await listOrdersForUser(session.user.id)

  return (
    <main className={cn(CONTAINER, 'py-8 sm:py-12')}>
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
            Account
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-[-0.02em] text-ink">My orders</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Signed in as <span className="font-semibold text-ink">{session.user.email}</span>
          </p>
        </div>
        <Link href="/" className={cn(BTN_OUTLINE, 'w-fit')}>
          Continue shopping
        </Link>
      </header>

      {orderList.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-border bg-card px-6 py-14 text-center shadow-sm">
          <span className="grid size-16 place-items-center rounded-full bg-brand-soft">
            <Package className="size-7 text-ink" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-xl font-extrabold text-ink">No orders yet</h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            When you place an order, it will show up here with its payment status and delivery
            details.
          </p>
          <Link href="/" className={cn(BTN_DARK, 'mt-5')}>
            Start shopping
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {orderList.map(({ order, items }) => {
            const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
            const firstItem = items[0]

            return (
              <li
                key={order.id}
                className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-extrabold text-ink">Order {order.id}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      Placed {formatOrderDate(order.createdAt)} · {itemCount}{' '}
                      {itemCount === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    {items.length > 0 && (
                      <ul className="flex flex-wrap gap-2" aria-hidden="true">
                        {items.slice(0, 4).map((item) => (
                          <li
                            key={item.id}
                            className="relative size-11 overflow-hidden rounded-lg border border-border bg-brand-soft"
                          >
                            <Image
                              src={item.imageUrl}
                              alt=""
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="line-clamp-2 text-sm font-semibold text-ink">
                      {firstItem ? firstItem.name : 'Order items'}
                      {items.length > 1 ? ` + ${items.length - 1} more` : ''}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="text-lg font-extrabold text-ink">
                      {formatPrice(order.totalCents)}
                    </span>
                    <Link
                      href={`/orders/${order.id}`}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-sm font-bold text-ink transition hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
                    >
                      {order.status === 'pending' ? 'Complete payment' : 'View order'}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}
