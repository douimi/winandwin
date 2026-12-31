'use client'

import { Button } from '@winandwin/ui'
import { useRouter, useSearchParams } from 'next/navigation'
import { type FormEvent, useState } from 'react'
import { signIn } from '@/lib/auth-client'
import { useApp } from '@/lib/i18n/app-lang-context'
import { AuthError, AuthFrame, AuthTitle, GiftWall } from '../auth-frame'
import { Field, PasswordField } from '../fields'
import { GoogleSignIn } from '../google-button'
import { AUTH_TEXT, authErrorText } from '../text'

/** Only pages of this site: a crafted link must not send the merchant elsewhere. */
function safeCallback(url: string | null): string {
  return url && /^\/(?![/\\])/.test(url) ? url : '/dashboard'
}

export function SignInForm({ googleEnabled }: { googleEnabled: boolean }) {
  const t = AUTH_TEXT[useApp().lang]
  const router = useRouter()
  const callbackUrl = safeCallback(useSearchParams().get('callbackUrl'))

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<{ code?: string; status?: number } | null>(null)
  const [loading, setLoading] = useState(false)

  // The account exists but an admin has not approved it yet: reassure, don't refuse
  const pending = error?.code === 'PENDING_ACTIVATION'

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const result = await signIn.email({ email, password })
      if (!result.error) {
        router.push(callbackUrl)
        return
      }
      // Some transport layers drop the code and only keep the message
      const waiting = /awaiting approval|pending activation/i.test(result.error.message ?? '')
      setError(waiting ? { code: 'PENDING_ACTIVATION' } : result.error)
    } catch {
      setError({})
    }
    setLoading(false)
  }

  return (
    <AuthFrame aside={<GiftWall />}>
      <AuthTitle title={t.signInTitle}>{t.signInIntro}</AuthTitle>
      <GoogleSignIn callbackURL={callbackUrl} enabled={googleEnabled} />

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
        <PasswordField value={password} onValue={setPassword} required autoComplete="current-password" />

        {pending && (
          <div role="status" className="rounded-lg bg-warning-soft px-4 py-3 text-[15px] text-warning">
            <p className="font-semibold">{t.pendingTitle}</p>
            <p className="mt-0.5">{t.pendingBody}</p>
          </div>
        )}
        {error && !pending && <AuthError>{authErrorText(error, t)}</AuthError>}

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? t.signingIn : t.signIn}
        </Button>
      </form>

      <div className="mt-4 flex flex-col items-center text-[15px]">
        <a
          href="/forgot-password"
          className="inline-flex min-h-11 items-center text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          {t.forgot}
        </a>
        <p className="flex min-h-11 flex-wrap items-center justify-center gap-x-1.5">
          {t.noAccount}
          <a href="/sign-up" className="font-semibold text-primary underline-offset-4 hover:underline">
            {t.createAccount}
          </a>
        </p>
      </div>
    </AuthFrame>
  )
}
