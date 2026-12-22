'use client'

import { useCallback, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, Loader2 } from 'lucide-react'
import { confirmOrderPaymentAction } from '@/app/actions/checkout'
import { useCart } from '@/components/cart-provider'
import { StripeEmbeddedCheckout } from '@/components/stripe-embedded-checkout'

export function OrderPayment({
  orderId,
  sessionId,
  clientSecret,
}: {
  orderId: string
  sessionId: string
  clientSecret: string
}) {
  const router = useRouter()
  const { refreshCart } = useCart()
  const [status, setStatus] = useState<'idle' | 'confirming' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)
  const runningRef = useRef(false)

  const handleComplete = useCallback(() => {
    if (runningRef.current) return
    runningRef.current = true
    setStatus('confirming')
    setError(null)

    confirmOrderPaymentAction(orderId, sessionId)
      .then(async (result) => {
        await refreshCart().catch(() => undefined)
        if (!result.ok) {
          setError(result.error ?? 'We could not confirm your payment yet.')
          setStatus('error')
        }
        router.refresh()
      })
      .catch((requestError) => {
        console.error('[cartzy] Payment confirmation failed', requestError)
        setError('We could not confirm your payment yet. Refresh this page in a moment.')
        setStatus('error')
      })
      .finally(() => {
        runningRef.current = false
      })
  }, [orderId, sessionId, refreshCart, router])

  return (
    <div>
      {status === 'confirming' && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2 rounded-lg border border-success/25 bg-success/10 px-3 py-2.5 text-sm font-semibold text-rating"
        >
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Payment received — confirming your order…
        </div>
      )}
      {status === 'error' && error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm font-medium text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      <StripeEmbeddedCheckout
        clientSecret={clientSecret}
        onComplete={handleComplete}
        className="min-h-[360px]"
      />
    </div>
  )
}
