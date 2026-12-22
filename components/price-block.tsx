import { discountPercent, formatPrice } from '@/lib/catalog'
import { cn } from '@/lib/utils'

export function PriceBlock({
  priceCents,
  compareAtCents,
  size = 'md',
  className,
}: {
  priceCents: number
  compareAtCents: number | null
  size?: 'md' | 'lg'
  className?: string
}) {
  const hasDiscount = Boolean(compareAtCents && compareAtCents > priceCents)
  const discount = discountPercent(priceCents, compareAtCents)

  return (
    <div className={cn('flex flex-wrap items-baseline gap-x-2 gap-y-0.5', className)}>
      <span
        className={cn(
          'font-extrabold tracking-tight text-ink',
          size === 'lg' ? 'text-3xl' : 'text-lg',
        )}
      >
        {formatPrice(priceCents)}
      </span>
      {hasDiscount && compareAtCents && (
        <>
          <span className="text-sm text-muted-foreground line-through">
            <span className="sr-only">Original price </span>
            <span aria-hidden="true">{formatPrice(compareAtCents)}</span>
          </span>
          <span className="text-xs font-extrabold text-destructive">
            <span className="sr-only">Save </span>
            {discount}% off
          </span>
        </>
      )}
    </div>
  )
}
