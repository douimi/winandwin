'use client'

import { Button } from '@winandwin/ui'
import { type FormEvent, useState } from 'react'
import { authClient } from '@/lib/auth-client'
import { useApp } from '@/lib/i18n/app-lang-context'
import { AuthError, AuthFrame, AuthTitle, GiftWall } from '../auth-frame'
import { Field } from '../fields'
import { AUTH_TEXT, authErrorText } from '../text'

export function ForgotPasswordForm() {
  const { lang } = useApp()
  const t = AUTH_TEXT[lang]
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<{ code?: string; status?: number } | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const result = await authClient.requestPasswordReset({
        email,
        redirectTo: '/reset-password',
        fetchOptions: { headers: { 'x-ui-lang': lang } },
      })
      if (result.error) setError(result.error)
      else setSent(true)
    } catch {
      setError({})
    }
    setLoading(false)
  }

  return (
    <AuthFrame aside={<GiftWall />}>
      {sent ? (
        // Same answer whether the account exists or not
        <div role="status">
          <AuthTitle title={t.resetSentTitle}>{t.resetSentBody(email)}</AuthTitle>
          <Button type="button" variant="outline" size="lg" className="w-full" onClick={() => setSent(false)}>
            {t.resetOtherEmail}
          </Button>
        </div>
      ) : (
        <>
          <AuthTitle title={t.forgotTitle}>{t.forgotIntro}</AuthTitle>
          <form onSubmit={handleSubmit} className="space-y-5">
            <Field
              label={t.email}
              type="email"
              placeholder={t.emailPlaceholder}
              value={email}
              onValue={setEmail}
              required
              autoComplete="email"
            />
            {error && <AuthError>{authErrorText(error, t)}</AuthError>}
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? t.resetSending : t.resetSend}
            </Button>
          </form>
        </>
      )}
      <a
        href="/sign-in"
        className="mt-4 inline-flex min-h-11 items-center self-center text-[15px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        {t.backToSignIn}
      </a>
    </AuthFrame>
  )
}
