import { orderStatusLabel } from '@/lib/order-status'
import { cn } from '@/lib/utils'

export function OrderStatusBadge({
  status,
  className,
}: {
  status: string
  className?: string
}) {
  const styles =
    status === 'paid'
      ? 'border-success/25 bg-success/10 text-rating'
      : status === 'pending'
        ? 'border-primary-hover/50 bg-primary/25 text-ink'
        : 'border-border bg-muted text-muted-foreground'

  const dotStyles =
    status === 'paid'
      ? 'bg-success'
      : status === 'pending'
        ? 'bg-primary-hover'
        : 'bg-muted-foreground'

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold',
        styles,
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', dotStyles)} aria-hidden="true" />
      {orderStatusLabel(status)}
    </span>
  )
}
