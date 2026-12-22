'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronDown, Loader2 } from 'lucide-react'
import { SORT_OPTIONS, type CategorySlug, type SortKey } from '@/lib/catalog'

export function SortSelect({
  value,
  category,
  q,
}: {
  value: SortKey
  category?: CategorySlug
  q?: string
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function handleChange(nextValue: SortKey) {
    const params = new URLSearchParams()
    if (category) params.set('category', category)
    if (q) params.set('q', q)
    if (nextValue !== 'featured') params.set('sort', nextValue)
    const query = params.toString()
    startTransition(() => {
      router.push(query ? `/?${query}` : '/', { scroll: false })
    })
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="sort-select" className="sr-only">
        Sort products
      </label>
      <div className="relative inline-flex items-center">
        {pending && (
          <Loader2
            className="pointer-events-none absolute left-3 size-4 animate-spin text-muted-foreground"
            aria-hidden="true"
          />
        )}
        <select
          id="sort-select"
          value={value}
          onChange={(event) => handleChange(event.target.value as SortKey)}
          disabled={pending}
          aria-busy={pending}
          className="h-10 cursor-pointer appearance-none rounded-lg border border-border bg-card pl-3 pr-9 text-sm font-semibold text-ink shadow-sm transition hover:border-ink/30 focus:border-ink focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-wait disabled:opacity-70"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 size-4 text-muted-foreground"
          aria-hidden="true"
        />
      </div>
    </div>
  )
}
