'use client'

import { useMemo } from 'react'
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from '@stripe/react-stripe-js'
import { getStripe } from '@/lib/stripe-client'

const stripePromise = getStripe()

export function StripeEmbeddedCheckout({
  clientSecret,
  onComplete,
  className,
}: {
  clientSecret: string
  onComplete: () => void
  className?: string
}) {
  const options = useMemo(
    () => ({ clientSecret, onComplete }),
    [clientSecret, onComplete],
  )

  return (
    <div className={className}>
      <EmbeddedCheckoutProvider stripe={stripePromise} options={options}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  )
}
