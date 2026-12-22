import Link from 'next/link'
import { AuthPanel } from '@/components/auth-panel'
import { Logo } from '@/components/logo'
import { CONTAINER } from '@/lib/ui'
import { cn } from '@/lib/utils'

export function AuthPage({
  mode,
  next,
}: {
  mode: 'login' | 'signup'
  next?: string | null
}) {
  return (
    <main className="bg-linear-to-b from-brand-soft via-background to-background">
      <div className={cn(CONTAINER, 'py-10 sm:py-16')}>
        <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-[0_24px_60px_-36px_rgba(17,24,39,0.35)] sm:p-8">
          <div className="mb-6 flex justify-center">
            <Logo />
          </div>
          <AuthPanel initialMode={mode} next={next} />
        </div>
        <p className="mx-auto mt-5 max-w-md text-center text-sm text-muted-foreground">
          Just browsing?{' '}
          <Link
            href="/"
            className="font-bold text-ink underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
          >
            Back to the shop
          </Link>
        </p>
      </div>
    </main>
  )
}
