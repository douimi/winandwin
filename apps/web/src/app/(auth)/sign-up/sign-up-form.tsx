'use client'

import { Button } from '@winandwin/ui'
import { useRouter } from 'next/navigation'
import { type FormEvent, useState } from 'react'
import { createMerchant } from '@/lib/api'
import { signUp } from '@/lib/auth-client'
import { useApp } from '@/lib/i18n/app-lang-context'
import { AuthError, AuthFrame, AuthTitle, GiftWall } from '../auth-frame'
import { CategoryPicker, Field, PasswordField } from '../fields'
import { GameAside } from '../game-aside'
import { GoogleSignIn } from '../google-button'
import { AUTH_TEXT, authErrorText } from '../text'

interface SignUpFormProps {
  googleEnabled: boolean
  /**
   * New accounts wait for an admin's approval: sign-in is blocked until then,
   * so the form ends on a confirmation instead of opening the dashboard.
   */
  moderationEnabled: boolean
}

export function SignUpForm({ googleEnabled, moderationEnabled }: SignUpFormProps) {
  const { lang } = useApp()
  const t = AUTH_TEXT[lang]
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', business: '', category: 'restaurant' })
  const [error, setError] = useState<{ code?: string; status?: number } | null>(null)
  const [loading, setLoading] = useState(false)
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)

  const set = (field: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [field]: value }))

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    let awaitingApproval = moderationEnabled
    try {
      const result = await signUp.email({ name: form.name, email: form.email, password: form.password })
      if (result.error) {
        // PENDING_ACTIVATION: the account is created, only its first session is
        // refused. Go on with the shop, so the admin knows who is asking.
        if (result.error.code !== 'PENDING_ACTIVATION') {
          setError(result.error)
          setLoading(false)
          return
        }
        awaitingApproval = true
      }
    } catch {
      setError({})
      setLoading(false)
      return
    }

    // Also created for accounts awaiting approval, so the admin sees the shop
    const shopCreated = await createMerchant({
      name: form.business,
      category: form.category,
      email: form.email,
      language: lang,
    }).then(
      () => true,
      () => false,
    )
    if (awaitingApproval) setPendingEmail(form.email)
    // The account exists either way: onboarding asks for the shop again
    else router.push(shopCreated ? '/dashboard' : '/onboarding')
  }

  if (pendingEmail) return <AccountCreated email={pendingEmail} />

  return (
    <AuthFrame aside={<GameAside businessName={form.business} category={form.category} />}>
      <AuthTitle title={t.signUpTitle}>{moderationEnabled ? t.signUpReviewed : t.signUpIntro}</AuthTitle>
      <GoogleSignIn callbackURL="/onboarding" enabled={googleEnabled} />

      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          label={t.business}
          placeholder={t.businessPlaceholder}
          value={form.business}
          onValue={set('business')}
          required
          maxLength={100}
          autoComplete="organization"
        />
        <CategoryPicker value={form.category} onChange={set('category')} />
        <Field
          label={t.yourName}
          value={form.name}
          onValue={set('name')}
          required
          maxLength={100}
          autoComplete="name"
        />
        <Field
          label={t.email}
          type="email"
          placeholder={t.emailPlaceholder}
          value={form.email}
          onValue={set('email')}
          required
          autoComplete="email"
        />
        <PasswordField
          help={t.passwordHelp}
          value={form.password}
          onValue={set('password')}
          required
          minLength={8}
          autoComplete="new-password"
        />
        {error && <AuthError>{authErrorText(error, t)}</AuthError>}
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? t.signingUp : t.signUp}
        </Button>
      </form>

      <p className="mt-4 flex min-h-11 flex-wrap items-center justify-center gap-x-1.5 text-[15px]">
        {t.haveAccount}
        <a href="/sign-in" className="font-semibold text-primary underline-offset-4 hover:underline">
          {t.signIn}
        </a>
      </p>
    </AuthFrame>
  )
}

function AccountCreated({ email }: { email: string }) {
  const t = AUTH_TEXT[useApp().lang]
  return (
    <AuthFrame aside={<GiftWall />}>
      <div role="status">
        <AuthTitle title={t.createdTitle}>{t.createdBody}</AuthTitle>
        <p className="rounded-lg bg-secondary px-4 py-3 text-[15px]">
          {t.createdEmail} <span className="break-all font-semibold">{email}</span>
        </p>
      </div>
      <Button asChild size="lg" variant="ink" className="mt-6 w-full">
        <a href="/">{t.backHome}</a>
      </Button>
    </AuthFrame>
  )
}
