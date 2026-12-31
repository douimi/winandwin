import { Suspense } from 'react'
import type { Metadata } from 'next'
import { isGoogleAuthEnabled } from '@/lib/auth-config'
import { SignInForm } from './sign-in-form'

export const metadata: Metadata = {
  title: 'Connexion',
  description: 'Connectez-vous à votre espace Win & Win : jeux, lots, coupons et joueurs.',
  alternates: { canonical: '/sign-in' },
  robots: { index: false, follow: true },
}

export default function SignInPage() {
  const googleEnabled = isGoogleAuthEnabled()
  return (
    <Suspense>
      <SignInForm googleEnabled={googleEnabled} />
    </Suspense>
  )
}
