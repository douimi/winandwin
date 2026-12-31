import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { requireSession, getUserInfo } from '@/lib/session'
import { OnboardingForm } from './onboarding-form'

// Post-Google-signup step. A user who signed up with Google has an auth
// record but no merchant yet, so this page collects the business name +
// category and creates the merchant. Users who already have a merchant
// are bounced straight to /dashboard.

export const metadata: Metadata = {
  title: 'Votre commerce',
  description: 'Dites-nous quel est votre commerce pour ouvrir votre espace Win & Win.',
  robots: { index: false, follow: false },
}

export default async function OnboardingPage() {
  const session = await requireSession()
  const { merchantId } = await getUserInfo(session.user.id)
  if (merchantId) {
    redirect('/dashboard')
  }

  return (
    <OnboardingForm
      userName={session.user.name ?? ''}
      userEmail={session.user.email ?? ''}
      userId={session.user.id}
    />
  )
}
