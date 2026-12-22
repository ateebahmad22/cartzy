# Cartzy — E-commerce Store

Full-stack e-commerce storefront built with Next.js 16 (App Router), React 19, Tailwind CSS v4 and shadcn/ui, with Neon Postgres, Neon Auth (email + password) and Stripe Embedded Checkout.

## Features

- Product catalog stored in Postgres (`products`, `cart_items`, `orders`, `order_items`)
- Cart persisted per session/cart id (`/api/cart`), animated cart drawer
- Email + password sign up / sign in with Neon Auth (managed JWKS-verified sessions)
- Checkout with shipping form, server-side price/quantity validation and Stripe Embedded Checkout
- Stripe webhook/return verification, idempotent order fulfillment, order history + order detail pages
- Help page, responsive layout, accessible components

## Project structure

```
app/                 Pages, server actions, API routes
  actions/checkout.ts        create/reuse Stripe checkout session
  api/auth/[...all]/         Neon Auth handler proxy
  api/cart/                  GET/POST/PATCH/DELETE cart
  checkout/                  Checkout page
  orders/                    Order history + /orders/[id]
  products/[id]/             Product detail page
  login/, signup/            Auth pages
components/          UI components (cart drawer, checkout client, product grid, auth...)
lib/                 DB schema/queries, auth, cart, catalog, stripe helpers, validation
public/              Product images and hero assets
schema.sql           Database DDL used for Neon Postgres
```

## Setup

1. Install dependencies:

```bash
pnpm install
```

2. Create the database tables in your Postgres (Neon) database:

```bash
psql "$DATABASE_URL" -f schema.sql
```

3. Add environment variables (`.env.local` / Vercel project settings):

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection string (Neon, pooled) |
| `NEON_AUTH_BASE_URL` | Neon Auth API base URL (sign up / sign in / sessions) |
| `NEON_AUTH_ORIGIN` | Optional. Origin sent to Neon Auth on server-to-server calls (defaults to `http://localhost:3000`) |
| `STRIPE_SECRET_KEY` | Stripe secret API key (server-side checkout session + payment verification) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key used by Embedded Checkout |

4. Configure Stripe:
   - Enable **Embedded Checkout** in the Stripe Dashboard.
   - The checkout session returns to `/orders/<id>`; the order page retrieves the session from Stripe server-side and marks the order paid only when Stripe reports `payment_status: paid`.
   - On Vercel, connect Neon and Stripe through the project integrations so these variables are injected automatically.

5. Run locally:

```bash
pnpm dev
```

Open http://localhost:3000.

## Notes

- Product seed data lives in `lib/products.ts` and `lib/catalog.ts`.
- Orders are always re-priced on the server from database prices; client-supplied totals are ignored.
- No secrets are included in this archive.
