'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, Loader2, ShieldCheck } from 'lucide-react'
import { restartOrderPaymentAction } from '@/app/actions/checkout'
import { BTN_DARK } from '@/lib/ui'
import { cn } from '@/lib/utils'

export function RestartPaymentButton({ orderId }: { orderId: string }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleClick() {
    if (pending) return
    setPending(true)
    setError(null)
    try {
      const result = await restartOrderPaymentAction(orderId)
      if (!result.ok) {
        setError(result.error)
        return
      }
      router.refresh()
    } catch (requestError) {
      console.error('[cartzy] Restart payment failed', requestError)
      setError('We could not start a new payment session. Please try again in a moment.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        aria-busy={pending}
        className={cn(BTN_DARK, 'px-6')}
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <ShieldCheck className="size-4" aria-hidden="true" />
        )}
        {pending ? 'Starting secure payment…' : 'Start secure payment'}
      </button>
      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm font-medium text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}
