'use client'

import {
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Lock,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import { confirmOrderPaymentAction, startCheckoutAction } from '@/app/actions/checkout'
import { useCart } from '@/components/cart-provider'
import { StripeEmbeddedCheckout } from '@/components/stripe-embedded-checkout'
import { formatPrice } from '@/lib/catalog'
import type { CartView } from '@/lib/cart-types'
import { COUNTRIES, addressSchema } from '@/lib/validation'
import { BTN_DARK, BTN_OUTLINE, INPUT_CLASS } from '@/lib/ui'
import { cn } from '@/lib/utils'

type FormValues = {
  fullName: string
  phone: string
  addressLine1: string
  addressLine2: string
  city: string
  state: string
  postalCode: string
  country: string
}

type FieldErrors = Partial<Record<keyof FormValues, string>>

const FIELD_IDS: Record<keyof FormValues, string> = {
  fullName: 'checkout-full-name',
  phone: 'checkout-phone',
  addressLine1: 'checkout-line1',
  addressLine2: 'checkout-line2',
  city: 'checkout-city',
  state: 'checkout-state',
  postalCode: 'checkout-postal',
  country: 'checkout-country',
}

const TEST_MODE = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.startsWith('pk_test_') ?? false

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-destructive">
      {message}
    </p>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-semibold text-ink">{value}</dd>
    </div>
  )
}

export function CheckoutClient({
  cart,
  user,
}: {
  cart: CartView
  user: { name: string; email: string }
}) {
  const router = useRouter()
  const { refreshCart } = useCart()
  const [step, setStep] = useState<'details' | 'payment'>('details')
  const [values, setValues] = useState<FormValues>(() => ({
    fullName: user.name ?? '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
  }))
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [payment, setPayment] = useState<{
    orderId: string
    clientSecret: string
    sessionId: string
  } | null>(null)
  const [confirming, setConfirming] = useState(false)
  const confirmingRef = useRef(false)

  function updateField(field: keyof FormValues) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { value } = event.target
      setValues((current) => ({ ...current, [field]: value }))
      setFieldErrors((current) =>
        current[field] ? { ...current, [field]: undefined } : current,
      )
      setFormError(null)
    }
  }

  async function handleDetailsSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setFormError(null)

    const parsed = addressSchema.safeParse(values)
    if (!parsed.success) {
      const nextErrors: FieldErrors = {}
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FormValues | undefined
        if (field && !nextErrors[field]) {
          nextErrors[field] = issue.message
        }
      }
      setFieldErrors(nextErrors)
      const firstField = Object.keys(nextErrors)[0] as keyof FormValues | undefined
      if (firstField) {
        document.getElementById(FIELD_IDS[firstField])?.focus()
      }
      return
    }

    setSubmitting(true)
    try {
      const result = await startCheckoutAction(parsed.data)
      if (!result.ok) {
        setFormError(result.error)
        return
      }
      setPayment({
        orderId: result.orderId,
        clientSecret: result.clientSecret,
        sessionId: result.sessionId,
      })
      setStep('payment')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      console.error('[cartzy] Checkout failed', error)
      setFormError('We could not start secure payment. Please try again in a moment.')
    } finally {
      setSubmitting(false)
    }
  }

  const handlePaymentComplete = useCallback(() => {
    if (!payment || confirmingRef.current) return
    confirmingRef.current = true
    setConfirming(true)
    confirmOrderPaymentAction(payment.orderId, payment.sessionId)
      .catch((error) => {
        console.error('[cartzy] Payment confirmation failed', error)
      })
      .then(async () => {
        await refreshCart().catch(() => undefined)
        router.push(`/orders/${payment.orderId}`)
        router.refresh()
      })
      .finally(() => {
        confirmingRef.current = false
        setConfirming(false)
      })
  }, [payment, refreshCart, router])

  const freeShipping = cart.shippingCents === 0

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <div className="space-y-5">
        <ol className="flex items-center gap-2 text-sm" aria-label="Checkout progress">
          <li
            aria-current={step === 'details' ? 'step' : undefined}
            className={cn(
              'flex items-center gap-2 rounded-full px-3 py-1.5 font-bold',
              step === 'details' ? 'bg-ink text-ink-foreground' : 'bg-success/10 text-rating',
            )}
          >
            {step === 'details' ? (
              <span className="grid size-5 place-items-center rounded-full bg-primary text-xs font-extrabold text-ink">
                1
              </span>
            ) : (
              <CheckCircle2 className="size-4" aria-hidden="true" />
            )}
            Details
          </li>
          <li aria-hidden="true" className="h-px w-6 bg-border" />
          <li
            aria-current={step === 'payment' ? 'step' : undefined}
            className={cn(
              'flex items-center gap-2 rounded-full px-3 py-1.5 font-bold',
              step === 'payment'
                ? 'bg-ink text-ink-foreground'
                : 'bg-card text-muted-foreground ring-1 ring-border',
            )}
          >
            <span
              className={cn(
                'grid size-5 place-items-center rounded-full text-xs font-extrabold',
                step === 'payment' ? 'bg-primary text-ink' : 'bg-muted text-muted-foreground',
              )}
            >
              2
            </span>
            Payment
          </li>
        </ol>

        {step === 'details' && (
          <form
            onSubmit={handleDetailsSubmit}
            noValidate
            className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-ink">
                  Shipping details
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Where should we send your order? We&apos;ll use this address for delivery.
                </p>
              </div>
              <Truck className="hidden size-6 shrink-0 text-ink/70 sm:block" aria-hidden="true" />
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor={FIELD_IDS.fullName}
                  className="mb-1.5 block text-sm font-semibold text-ink"
                >
                  Full name
                </label>
                <input
                  id={FIELD_IDS.fullName}
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={values.fullName}
                  onChange={updateField('fullName')}
                  aria-invalid={Boolean(fieldErrors.fullName) || undefined}
                  aria-describedby={fieldErrors.fullName ? 'checkout-full-name-error' : undefined}
                  className={INPUT_CLASS}
                />
                <FieldError id="checkout-full-name-error" message={fieldErrors.fullName} />
              </div>

              <div>
                <label
                  htmlFor={FIELD_IDS.phone}
                  className="mb-1.5 block text-sm font-semibold text-ink"
                >
                  Phone <span className="font-normal text-muted-foreground">(optional)</span>
                </label>
                <input
                  id={FIELD_IDS.phone}
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={values.phone}
                  onChange={updateField('phone')}
                  placeholder="+1 555 123 4567"
                  aria-invalid={Boolean(fieldErrors.phone) || undefined}
                  aria-describedby={fieldErrors.phone ? 'checkout-phone-error' : undefined}
                  className={INPUT_CLASS}
                />
                <FieldError id="checkout-phone-error" message={fieldErrors.phone} />
              </div>

              <div>
                <label
                  htmlFor={FIELD_IDS.country}
                  className="mb-1.5 block text-sm font-semibold text-ink"
                >
                  Country
                </label>
                <select
                  id={FIELD_IDS.country}
                  name="country"
                  autoComplete="country-name"
                  required
                  value={values.country}
                  onChange={updateField('country')}
                  aria-invalid={Boolean(fieldErrors.country) || undefined}
                  aria-describedby={fieldErrors.country ? 'checkout-country-error' : undefined}
                  className={cn(INPUT_CLASS, 'cursor-pointer')}
                >
                  {COUNTRIES.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
                <FieldError id="checkout-country-error" message={fieldErrors.country} />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor={FIELD_IDS.addressLine1}
                  className="mb-1.5 block text-sm font-semibold text-ink"
                >
                  Street address
                </label>
                <input
                  id={FIELD_IDS.addressLine1}
                  name="addressLine1"
                  type="text"
                  autoComplete="address-line1"
                  required
                  value={values.addressLine1}
                  onChange={updateField('addressLine1')}
                  placeholder="123 Sunny Lane"
                  aria-invalid={Boolean(fieldErrors.addressLine1) || undefined}
                  aria-describedby={
                    fieldErrors.addressLine1 ? 'checkout-line1-error' : undefined
                  }
                  className={INPUT_CLASS}
                />
                <FieldError id="checkout-line1-error" message={fieldErrors.addressLine1} />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor={FIELD_IDS.addressLine2}
                  className="mb-1.5 block text-sm font-semibold text-ink"
                >
                  Apartment, suite, etc.{' '}
                  <span className="font-normal text-muted-foreground">(optional)</span>
                </label>
                <input
                  id={FIELD_IDS.addressLine2}
                  name="addressLine2"
                  type="text"
                  autoComplete="address-line2"
                  value={values.addressLine2}
                  onChange={updateField('addressLine2')}
                  aria-invalid={Boolean(fieldErrors.addressLine2) || undefined}
                  aria-describedby={
                    fieldErrors.addressLine2 ? 'checkout-line2-error' : undefined
                  }
                  className={INPUT_CLASS}
                />
                <FieldError id="checkout-line2-error" message={fieldErrors.addressLine2} />
              </div>

              <div>
                <label
                  htmlFor={FIELD_IDS.city}
                  className="mb-1.5 block text-sm font-semibold text-ink"
                >
                  City
                </label>
                <input
                  id={FIELD_IDS.city}
                  name="city"
                  type="text"
                  autoComplete="address-level2"
                  required
                  value={values.city}
                  onChange={updateField('city')}
                  aria-invalid={Boolean(fieldErrors.city) || undefined}
                  aria-describedby={fieldErrors.city ? 'checkout-city-error' : undefined}
                  className={INPUT_CLASS}
                />
                <FieldError id="checkout-city-error" message={fieldErrors.city} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor={FIELD_IDS.state}
                    className="mb-1.5 block text-sm font-semibold text-ink"
                  >
                    State / region
                  </label>
                  <input
                    id={FIELD_IDS.state}
                    name="state"
                    type="text"
                    autoComplete="address-level1"
                    required
                    value={values.state}
                    onChange={updateField('state')}
                    aria-invalid={Boolean(fieldErrors.state) || undefined}
                    aria-describedby={fieldErrors.state ? 'checkout-state-error' : undefined}
                    className={INPUT_CLASS}
                  />
                  <FieldError id="checkout-state-error" message={fieldErrors.state} />
                </div>
                <div>
                  <label
                    htmlFor={FIELD_IDS.postalCode}
                    className="mb-1.5 block text-sm font-semibold text-ink"
                  >
                    Postal code
                  </label>
                  <input
                    id={FIELD_IDS.postalCode}
                    name="postalCode"
                    type="text"
                    autoComplete="postal-code"
                    required
                    value={values.postalCode}
                    onChange={updateField('postalCode')}
                    aria-invalid={Boolean(fieldErrors.postalCode) || undefined}
                    aria-describedby={
                      fieldErrors.postalCode ? 'checkout-postal-error' : undefined
                    }
                    className={INPUT_CLASS}
                  />
                  <FieldError id="checkout-postal-error" message={fieldErrors.postalCode} />
                </div>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm font-medium text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Link href="/" className={cn(BTN_OUTLINE, 'sm:w-auto')}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                Keep shopping
              </Link>
              <button type="submit" disabled={submitting} className={cn(BTN_DARK, 'sm:min-w-[220px]')}>
                {submitting ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Lock className="size-4" aria-hidden="true" />
                )}
                {submitting ? 'Starting secure payment…' : 'Continue to payment'}
              </button>
            </div>
          </form>
        )}

        {step === 'payment' && payment && (
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-ink">
                  Secure payment
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Order <span className="font-bold text-ink">{payment.orderId}</span> is reserved.
                  Finish paying below to confirm it.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-xs font-bold text-rating">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                Powered by Stripe
              </span>
            </div>

            {confirming && (
              <div
                role="status"
                className="mt-5 flex items-center gap-2 rounded-lg border border-success/25 bg-success/10 px-3 py-2.5 text-sm font-semibold text-rating"
              >
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Payment received — confirming your order…
              </div>
            )}

            <StripeEmbeddedCheckout
              clientSecret={payment.clientSecret}
              onComplete={handlePaymentComplete}
              className="mt-5 min-h-[360px]"
            />

            {TEST_MODE && (
              <p className="mt-4 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                Test mode: use card <span className="font-bold text-ink">4242 4242 4242 4242</span>{' '}
                with any future expiry date, any CVC and any postal code.
              </p>
            )}
          </div>
        )}
      </div>

      <aside className="lg:sticky lg:top-24">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="text-base font-extrabold text-ink">Order summary</h2>
          <ul className="mt-4 space-y-3">
            {cart.items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-border bg-brand-soft">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm font-semibold leading-snug text-ink">
                    {item.name}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    Qty {item.quantity} · {formatPrice(item.unitPriceCents)} each
                  </span>
                </span>
                <span className="text-sm font-bold text-ink">
                  {formatPrice(item.lineTotalCents)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-1.5 border-t border-border pt-4 text-sm">
            <SummaryRow label="Subtotal" value={formatPrice(cart.subtotalCents)} />
            <SummaryRow
              label="Shipping"
              value={freeShipping ? 'Free' : formatPrice(cart.shippingCents)}
            />
            <div className="flex items-center justify-between border-t border-border pt-2 text-base">
              <dt className="font-bold text-ink">Total</dt>
              <dd className="font-extrabold text-ink">{formatPrice(cart.totalCents)}</dd>
            </div>
          </dl>

          <p className="mt-4 flex items-start gap-2 rounded-lg bg-brand-soft p-3 text-xs leading-relaxed text-ink/80">
            <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>
              Prices and totals are confirmed securely on our server. Card details are handled by
              Stripe and never touch Cartzy.
            </span>
          </p>
        </div>
      </aside>
    </div>
  )
}
