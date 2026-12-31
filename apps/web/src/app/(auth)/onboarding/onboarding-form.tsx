'use client'

import { Button } from '@winandwin/ui'
import { useRouter } from 'next/navigation'
import { type FormEvent, useState } from 'react'
import { createMerchant } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { AuthError, AuthFrame, AuthTitle } from '../auth-frame'
import { CategoryPicker, Field } from '../fields'
import { GameAside } from '../game-aside'
import { AUTH_TEXT } from '../text'

interface OnboardingFormProps {
  userName: string
  userEmail: string
}

export function OnboardingForm({ userName, userEmail }: OnboardingFormProps) {
  const { lang } = useApp()
  const t = AUTH_TEXT[lang]
  const router = useRouter()
  const [business, setBusiness] = useState('')
  const [category, setCategory] = useState('restaurant')
  const [failed, setFailed] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setFailed(false)
    try {
      await createMerchant({ name: business, category, email: userEmail, language: lang })
      router.push('/dashboard')
      router.refresh()
    } catch {
      setFailed(true)
      setLoading(false)
    }
  }

  return (
    <AuthFrame aside={<GameAside businessName={business} category={category} />}>
      <AuthTitle title={t.onboardingTitle(userName.split(' ')[0] ?? '')}>{t.onboardingIntro}</AuthTitle>
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          label={t.business}
          placeholder={t.businessPlaceholder}
          value={business}
          onValue={setBusiness}
          required
          maxLength={100}
          autoComplete="organization"
          autoFocus
        />
        <CategoryPicker value={category} onChange={setCategory} />
        {failed && <AuthError>{t.errorOther}</AuthError>}
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? t.onboardingBusy : t.onboardingSubmit}
        </Button>
      </form>
    </AuthFrame>
  )
}
