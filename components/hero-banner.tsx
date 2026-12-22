import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, RotateCcw, ShieldCheck, Truck } from 'lucide-react'
import { BTN_DARK, CONTAINER } from '@/lib/ui'
import { cn } from '@/lib/utils'

const PERKS = [
  { icon: Truck, label: 'Free shipping over $75' },
  { icon: RotateCcw, label: '30-day returns' },
  { icon: ShieldCheck, label: 'Secure Stripe checkout' },
]

export function HeroBanner() {
  return (
    <section aria-labelledby="hero-heading" className={cn(CONTAINER, 'mt-6')}>
      <div className="relative overflow-hidden rounded-3xl border border-ink/10 bg-linear-to-br from-primary via-primary/70 to-card shadow-[0_20px_50px_-30px_rgba(17,24,39,0.35)]">
        <div className="grid items-stretch gap-6 p-6 sm:p-9 md:grid-cols-[1.05fr_0.95fr] md:gap-8 lg:p-12">
          <div className="flex flex-col justify-center">
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-ink/10 bg-card/80 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink">
              Shop smart <span aria-hidden="true">·</span> Pay secure
            </p>
            <h1
              id="hero-heading"
              className="mt-4 text-balance text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[42px] lg:text-[46px]"
            >
              The good stuff, at prices that feel good.
            </h1>
            <p className="mt-4 max-w-lg text-pretty text-[15px] leading-relaxed text-ink/75 sm:text-base">
              Bright deals on tech, style, home and wellness — hand-picked for everyday life. Free
              shipping over $75 and secure checkout with Stripe.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="#products" className={cn(BTN_DARK, 'px-6')}>
                Shop now
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <span className="text-sm font-semibold text-ink/70">Save up to 29% this week</span>
            </div>

            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2">
              {PERKS.map((perk) => (
                <li
                  key={perk.label}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink/80"
                >
                  <perk.icon className="size-4" aria-hidden="true" />
                  {perk.label}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative min-h-[250px] overflow-hidden rounded-2xl border border-ink/10 bg-brand-soft shadow-sm sm:min-h-[320px] md:min-h-[360px]">
            <Image
              src="/hero/hero-bag.png"
              alt="A bright yellow Cartzy shopping bag surrounded by headphones, sneakers, sunglasses and everyday essentials"
              fill
              priority
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
