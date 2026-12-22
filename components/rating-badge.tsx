import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

export function RatingBadge({
  rating,
  reviewCount,
  className,
}: {
  rating: number
  reviewCount: number
  className?: string
}) {
  const formattedCount = reviewCount.toLocaleString('en-US')
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1 rounded-full bg-rating px-2 py-0.5 text-xs font-bold leading-5 text-rating-foreground',
        className,
      )}
    >
      <Star className="size-3 fill-current" aria-hidden="true" />
      <span aria-hidden="true">{rating.toFixed(1)}</span>
      <span className="sr-only">Rated {rating.toFixed(1)} out of 5</span>
      <span aria-hidden="true" className="font-semibold opacity-90">
        ({formattedCount})
      </span>
      <span className="sr-only">from {formattedCount} reviews</span>
    </span>
  )
}
