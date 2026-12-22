'use client'

import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { AuthPanel } from '@/components/auth-panel'
import { useAuth } from '@/components/auth-provider'
import { Logo } from '@/components/logo'

export function AuthModal() {
  const { authModal, closeAuthModal } = useAuth()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (authModal.open && !dialog.open) {
      dialog.showModal()
    } else if (!authModal.open && dialog.open) {
      dialog.close()
    }
  }, [authModal.open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="auth-modal-title"
      onClose={closeAuthModal}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeAuthModal()
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-border bg-card p-0 text-foreground shadow-2xl open:animate-modal-in"
    >
      {authModal.open && (
        <div className="relative p-6 sm:p-7">
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close sign in dialog"
            className="absolute right-4 top-4 grid size-9 place-items-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <X className="size-5" aria-hidden="true" />
          </button>

          <div className="mb-5 flex items-center">
            <Logo href={null} />
          </div>

          <h2 id="auth-modal-title" className="text-xl font-extrabold tracking-tight text-ink">
            {authModal.mode === 'login' ? 'Sign in to Cartzy' : 'Join Cartzy'}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {authModal.next === '/checkout'
              ? 'Sign in to continue to secure checkout.'
              : 'One account for your cart, checkout and order history.'}
          </p>

          <AuthPanel
            key={`${authModal.mode}-${authModal.next ?? ''}`}
            initialMode={authModal.mode}
            next={authModal.next}
            onSuccess={closeAuthModal}
            compact
          />
        </div>
      )}
    </dialog>
  )
}
