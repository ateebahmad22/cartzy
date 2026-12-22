import 'server-only'
import Stripe from 'stripe'

const secretKey = process.env.STRIPE_SECRET_KEY

export const isStripeConfigured = Boolean(secretKey)

export const stripe = secretKey
  ? new Stripe(secretKey, {
      maxNetworkRetries: 2,
      appInfo: { name: 'Cartzy', version: '1.0.0' },
    })
  : (null as unknown as Stripe)
