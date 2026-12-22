import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthPage } from '@/components/auth-page'
import { getSession } from '@/lib/auth'
import { sanitizeNextPath } from '@/lib/navigation'

export const metadata: Metadata = {
  title: 'Login',
  description: 'Sign in to your Cartzy account to check out faster and see your orders.',
}

export default async function LoginPage({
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

  return <AuthPage mode="login" next={safeNext} />
}
