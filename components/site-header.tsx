'use client'

import { Suspense, useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Loader2, LogOut, Package, Search, ShoppingBag, UserRound } from 'lucide-react'
import { Logo } from '@/components/logo'
import { useAuth } from '@/components/auth-provider'
import { useCart } from '@/components/cart-provider'
import { sanitizeSearchQuery } from '@/lib/catalog'
import { CONTAINER, FOCUS_RING } from '@/lib/ui'
import { cn } from '@/lib/utils'

const SEARCH_WRAPPER =
  'relative order-3 flex w-full items-center sm:order-2 sm:mx-auto sm:w-auto sm:flex-1 sm:max-w-xl sm:px-4'

function HeaderSearch() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const urlQuery = sanitizeSearchQuery(searchParams.get('q') ?? '')
  const [search, setSearch] = useState(urlQuery)

  useEffect(() => {
    setSearch(urlQuery)
  }, [urlQuery])

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = search.replace(/\s+/g, ' ').trim()
    router.push(query ? `/?q=${encodeURIComponent(query)}` : '/')
  }

  return (
    <form role="search" onSubmit={handleSearch} className={SEARCH_WRAPPER}>
      <label htmlFor="site-search" className="sr-only">
        Search products
      </label>
      <Search
        className="pointer-events-none absolute left-4 size-[18px] text-muted-foreground sm:left-8"
        aria-hidden="true"
      />
      <input
        id="site-search"
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search headphones, sneakers, lamps…"
        autoComplete="off"
        enterKeyHint="search"
        className="h-11 w-full rounded-full border border-ink/10 bg-card pl-11 pr-14 text-sm text-ink shadow-sm transition placeholder:text-muted-foreground focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/15 sm:pl-[52px]"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-1.5 grid size-8 place-items-center rounded-full bg-ink text-ink-foreground transition hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:right-6"
      >
        <Search className="size-4" aria-hidden="true" />
      </button>
    </form>
  )
}

export function SiteHeader() {
  const { user, isLoading, isSigningOut, signOut, openAuthModal } = useAuth()
  const { count, openCart } = useCart()

  const firstName = user?.name?.trim().split(/\s+/)[0]

  return (
    <header className="sticky top-0 z-40 border-b border-primary-hover/30 bg-primary shadow-[0_1px_0_rgba(17,24,39,0.04)]">
      <div
        className={cn(
          CONTAINER,
          'flex flex-wrap items-center gap-x-3 gap-y-3 py-3 sm:h-16 sm:flex-nowrap sm:py-0',
        )}
      >
        <div className="order-1">
          <Logo />
        </div>

        <Suspense
          fallback={
            <div className={SEARCH_WRAPPER} aria-hidden="true">
              <div className="h-11 w-full rounded-full border border-ink/10 bg-card/80 shadow-sm" />
            </div>
          }
        >
          <HeaderSearch />
        </Suspense>

        <div className="order-2 ml-auto flex items-center gap-1.5 sm:order-3 sm:ml-0 sm:gap-2">
          {isLoading && (
            <span
              aria-hidden="true"
              className="h-11 w-[88px] animate-pulse rounded-xl bg-ink/10 motion-reduce:animate-none"
            />
          )}

          {!isLoading && !user && (
            <button
              type="button"
              onClick={() => openAuthModal({ mode: 'login' })}
              className={cn(
                'inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-ink transition hover:bg-ink/10',
                FOCUS_RING,
              )}
            >
              <UserRound className="size-[18px]" aria-hidden="true" />
              <span>Sign in</span>
            </button>
          )}

          {!isLoading && user && (
            <>
              <Link
                href="/orders"
                className={cn(
                  'inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-ink transition hover:bg-ink/10',
                  FOCUS_RING,
                )}
                aria-label={firstName ? `${firstName}, view your orders` : 'View your orders'}
              >
                <Package className="size-[18px]" aria-hidden="true" />
                <span className="hidden md:inline">My orders</span>
              </Link>
              <button
                type="button"
                onClick={() => signOut()}
                disabled={isSigningOut}
                aria-label="Sign out"
                className={cn(
                  'grid size-11 place-items-center rounded-xl text-ink transition hover:bg-ink/10 disabled:opacity-60',
                  FOCUS_RING,
                )}
              >
                {isSigningOut ? (
                  <Loader2 className="size-[18px] animate-spin" aria-hidden="true" />
                ) : (
                  <LogOut className="size-[18px]" aria-hidden="true" />
                )}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={openCart}
            aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`}
            className={cn(
              'relative inline-flex h-11 items-center gap-2 rounded-xl bg-ink px-3.5 text-sm font-bold text-ink-foreground transition hover:bg-ink/90',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-primary',
            )}
          >
            <ShoppingBag className="size-[18px]" aria-hidden="true" />
            <span>Cart</span>
            <span
              aria-hidden="true"
              className="grid min-w-5 place-items-center rounded-full bg-destructive px-1.5 text-xs font-extrabold leading-5 text-destructive-foreground"
            >
              {count}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
