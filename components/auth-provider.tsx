'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { usePathname, useRouter } from 'next/navigation'
import useSWR from 'swr'

export type AuthMode = 'login' | 'signup'

export type ClientUser = {
  id: string
  name: string
  email: string
}

type SessionPayload = {
  user: ClientUser
  session?: unknown
}

type AuthModalState = {
  open: boolean
  mode: AuthMode
  next: string | null
}

type AuthContextValue = {
  user: ClientUser | null
  isLoading: boolean
  isSigningOut: boolean
  refreshSession: () => Promise<SessionPayload | null | undefined>
  signOut: () => Promise<void>
  authModal: AuthModalState
  openAuthModal: (options?: { mode?: AuthMode; next?: string | null }) => void
  closeAuthModal: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

async function sessionFetcher(url: string): Promise<SessionPayload | null> {
  const response = await fetch(url, { credentials: 'same-origin', cache: 'no-store' })
  if (!response.ok) return null
  const data = await response.json().catch(() => null)
  if (data && typeof data === 'object' && data.user && data.user.id) {
    return data as SessionPayload
  }
  return null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { data, isLoading, mutate } = useSWR<SessionPayload | null>(
    '/api/auth/get-session',
    sessionFetcher,
    { revalidateOnFocus: false, shouldRetryOnError: false },
  )
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [authModal, setAuthModal] = useState<AuthModalState>({
    open: false,
    mode: 'login',
    next: null,
  })

  const refreshSession = useCallback(async () => {
    return mutate()
  }, [mutate])

  const openAuthModal = useCallback((options?: { mode?: AuthMode; next?: string | null }) => {
    setAuthModal({
      open: true,
      mode: options?.mode ?? 'login',
      next: options?.next ?? null,
    })
  }, [])

  const closeAuthModal = useCallback(() => {
    setAuthModal((current) => (current.open ? { ...current, open: false } : current))
  }, [])

  const signOut = useCallback(async () => {
    setIsSigningOut(true)
    try {
      await fetch('/api/auth/sign-out', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
        credentials: 'same-origin',
      })
      await mutate(null, { revalidate: false })
      const onPrivatePage = pathname.startsWith('/orders') || pathname.startsWith('/checkout')
      if (onPrivatePage) {
        router.push('/')
      }
      router.refresh()
    } catch (error) {
      console.error('[cartzy] Sign out failed', error)
    } finally {
      setIsSigningOut(false)
    }
  }, [mutate, pathname, router])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: data?.user ?? null,
      isLoading,
      isSigningOut,
      refreshSession,
      signOut,
      authModal,
      openAuthModal,
      closeAuthModal,
    }),
    [data?.user, isLoading, isSigningOut, refreshSession, signOut, authModal, openAuthModal, closeAuthModal],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
