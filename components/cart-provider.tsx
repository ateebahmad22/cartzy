'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import useSWR from 'swr'
import type { CartView } from '@/lib/cart-types'
import { FREE_SHIPPING_THRESHOLD_CENTS } from '@/lib/catalog'

const EMPTY_CART: CartView = {
  items: [],
  count: 0,
  subtotalCents: 0,
  shippingCents: 0,
  totalCents: 0,
  freeShippingThresholdCents: FREE_SHIPPING_THRESHOLD_CENTS,
  freeShippingRemainingCents: FREE_SHIPPING_THRESHOLD_CENTS,
}

type CartContextValue = {
  cart: CartView
  count: number
  isLoading: boolean
  isBusy: boolean
  error: string | null
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  addItem: (productId: string, quantity?: number) => Promise<boolean>
  updateItem: (productId: string, quantity: number) => Promise<boolean>
  removeItem: (productId: string) => Promise<boolean>
  refreshCart: () => Promise<CartView | undefined>
}

const CartContext = createContext<CartContextValue | null>(null)

async function cartFetcher(url: string): Promise<CartView> {
  const response = await fetch(url, { credentials: 'same-origin', cache: 'no-store' })
  if (!response.ok) {
    throw new Error('Could not load your cart.')
  }
  return (await response.json()) as CartView
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { data, error: loadError, isLoading, mutate } = useSWR<CartView>('/api/cart', cartFetcher, {
    revalidateOnFocus: true,
    shouldRetryOnError: false,
  })
  const [actionError, setActionError] = useState<string | null>(null)
  const [busyCount, setBusyCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)

  const cart = data ?? EMPTY_CART

  const runMutation = useCallback(
    async (
      method: 'POST' | 'PATCH' | 'DELETE',
      payload?: Record<string, unknown>,
      productId?: string,
    ): Promise<CartView | null> => {
      setActionError(null)
      let url = '/api/cart'
      if (method === 'DELETE' && productId) {
        url += `?productId=${encodeURIComponent(productId)}`
      }
      try {
        const response = await fetch(url, {
          method,
          headers: payload ? { 'Content-Type': 'application/json' } : undefined,
          body: payload ? JSON.stringify(payload) : undefined,
          credentials: 'same-origin',
          cache: 'no-store',
        })
        const result = await response.json().catch(() => null)
        if (!response.ok || !result || !Array.isArray(result.items)) {
          const message =
            result && typeof result.error === 'string'
              ? result.error
              : 'We could not update your cart. Please try again.'
          setActionError(message)
          await mutate()
          return null
        }
        const nextCart = result as CartView
        await mutate(nextCart, { revalidate: false })
        return nextCart
      } catch (error) {
        console.error('[cartzy] Cart request failed', error)
        setActionError('We could not reach the store. Check your connection and try again.')
        return null
      }
    },
    [mutate],
  )

  const addItem = useCallback(
    async (productId: string, quantity = 1): Promise<boolean> => {
      setBusyCount((count) => count + 1)
      try {
        const result = await runMutation('POST', { productId, quantity })
        setIsOpen(true)
        return Boolean(result)
      } finally {
        setBusyCount((count) => Math.max(0, count - 1))
      }
    },
    [runMutation],
  )

  const updateItem = useCallback(
    async (productId: string, quantity: number): Promise<boolean> => {
      setBusyCount((count) => count + 1)
      try {
        const result = await runMutation('PATCH', { productId, quantity })
        return Boolean(result)
      } finally {
        setBusyCount((count) => Math.max(0, count - 1))
      }
    },
    [runMutation],
  )

  const removeItem = useCallback(
    async (productId: string): Promise<boolean> => {
      setBusyCount((count) => count + 1)
      try {
        const result = await runMutation('DELETE', undefined, productId)
        return Boolean(result)
      } finally {
        setBusyCount((count) => Math.max(0, count - 1))
      }
    },
    [runMutation],
  )

  const refreshCart = useCallback(async () => {
    return mutate()
  }, [mutate])

  const openCart = useCallback(() => setIsOpen(true), [])
  const closeCart = useCallback(() => {
    setIsOpen(false)
    setActionError(null)
  }, [])

  const error =
    actionError ?? (loadError ? 'Could not load your cart. Refresh the page to try again.' : null)

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      count: cart.count,
      isLoading,
      isBusy: busyCount > 0,
      error,
      isOpen,
      openCart,
      closeCart,
      addItem,
      updateItem,
      removeItem,
      refreshCart,
    }),
    [
      cart,
      isLoading,
      busyCount,
      error,
      isOpen,
      openCart,
      closeCart,
      addItem,
      updateItem,
      removeItem,
      refreshCart,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used inside CartProvider')
  }
  return context
}
