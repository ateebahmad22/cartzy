import Link from 'next/link'
import { ArrowLeft, SearchX } from 'lucide-react'
import { Logo } from '@/components/logo'
import { BTN_DARK, BTN_OUTLINE, CONTAINER } from '@/lib/ui'
import { cn } from '@/lib/utils'

export default function NotFound() {
  return (
    <main className={cn(CONTAINER, 'flex flex-col items-center py-16 text-center sm:py-24')}>
      <Logo />
      <span className="mt-8 grid size-16 place-items-center rounded-full bg-brand-soft">
        <SearchX className="size-7 text-ink" aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-balance text-3xl font-extrabold tracking-[-0.02em] text-ink">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-2 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">
        The link may be old, or the product may have sold out. Try the shop or head back to the
        help center.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className={BTN_DARK}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to the shop
        </Link>
        <Link href="/help" className={BTN_OUTLINE}>
          Visit help center
        </Link>
      </div>
    </main>
  )
}
