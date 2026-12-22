import Link from 'next/link'
import { Headphones, HeartPulse, Lamp, LayoutGrid, Shirt, type LucideIcon } from 'lucide-react'
import { CONTAINER, FOCUS_RING } from '@/lib/ui'
import { PRODUCT_CATEGORIES, type CategorySlug, type SortKey } from '@/lib/catalog'
import { cn } from '@/lib/utils'

const ICONS: Record<string, LucideIcon> = {
  all: LayoutGrid,
  tech: Headphones,
  style: Shirt,
  home: Lamp,
  wellness: HeartPulse,
}

const CATEGORIES: { slug: 'all' | CategorySlug; label: string }[] = [
  { slug: 'all', label: 'All' },
  ...PRODUCT_CATEGORIES.map((category) => ({ slug: category.slug, label: category.label })),
]

function buildHref(slug: 'all' | CategorySlug, q: string | undefined, sort: SortKey | undefined) {
  const params = new URLSearchParams()
  if (slug !== 'all') params.set('category', slug)
  if (q) params.set('q', q)
  if (sort && sort !== 'featured') params.set('sort', sort)
  const query = params.toString()
  return query ? `/?${query}` : '/'
}

export function CategoryStrip({
  activeCategory,
  q,
  sort,
}: {
  activeCategory?: CategorySlug
  q?: string
  sort?: SortKey
}) {
  const active = activeCategory ?? 'all'

  return (
    <nav aria-label="Shop by category" className="border-b border-border bg-card">
      <div className={cn(CONTAINER, 'scrollbar-none flex gap-2 overflow-x-auto py-3')}>
        {CATEGORIES.map((category) => {
          const Icon = ICONS[category.slug] ?? LayoutGrid
          const isActive = active === category.slug
          return (
            <Link
              key={category.slug}
              href={buildHref(category.slug, q, sort)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition',
                FOCUS_RING,
                isActive
                  ? 'border-primary bg-primary text-ink shadow-[inset_0_0_0_1px_var(--primary-hover)]'
                  : 'border-border bg-card text-foreground/80 hover:border-primary-hover hover:bg-brand-soft hover:text-ink',
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {category.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
