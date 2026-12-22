import Link from 'next/link'
import { ShoppingCart, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Logo({
  className,
  tone = 'light',
  href = '/',
}: {
  className?: string
  tone?: 'light' | 'dark'
  href?: string | null
}) {
  const content = (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span
        className={cn(
          'relative inline-flex size-9 items-center justify-center rounded-xl',
          tone === 'dark' ? 'bg-ink-foreground/10' : 'bg-ink',
        )}
      >
        <ShoppingCart className="size-5 text-orange" strokeWidth={2.4} aria-hidden="true" />
        <Sparkles
          className="absolute -right-1 -top-1 size-4 text-teal"
          fill="currentColor"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </span>
      <span
        className={cn(
          'text-2xl font-extrabold tracking-[-0.03em]',
          tone === 'dark' ? 'text-ink-foreground' : 'text-ink',
        )}
      >
        Cartzy
      </span>
    </span>
  )

  if (!href) return content

  return (
    <Link
      href={href}
      aria-label="Cartzy home"
      className="inline-flex shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
    >
      {content}
    </Link>
  )
}
