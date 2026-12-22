import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthPage } from '@/components/auth-page'
import { getSession } from '@/lib/auth'
import { sanitizeNextPath } from '@/lib/navigation'

export const metadata: Metadata = {
  title: 'Sign up',
  description: 'Create a Cartzy account to save your cart, check out faster and track orders.',
}

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const params = await searchParams
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next
  const safeNext = sanitizeNextPath(rawNext)
  const session = await getSession()

  if (session) {
    const destination =
      safeNext && !safeNext.startsWith('/login') && !safeNext.startsWith('/signup')
        ? safeNext
        : '/'
    redirect(destination)
  }

  return <AuthPage mode="signup" next={safeNext} />
}
