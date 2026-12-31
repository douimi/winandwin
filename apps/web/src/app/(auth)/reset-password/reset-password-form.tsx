'use client'

import { Button } from '@winandwin/ui'
import { useSearchParams } from 'next/navigation'
import { type FormEvent, useState } from 'react'
import { authClient } from '@/lib/auth-client'
import { useApp } from '@/lib/i18n/app-lang-context'
import { AuthError, AuthFrame, AuthTitle, GiftWall } from '../auth-frame'
import { PasswordField } from '../fields'
import { AUTH_TEXT, authErrorText } from '../text'

/** Opened from the email: ?token=… when the link is good, ?error=… when it is not. */
export function ResetPasswordForm() {
  const t = AUTH_TEXT[useApp().lang]
  const params = useSearchParams()
  const token = params.get('error') ? null : params.get('token')
  const [password, setPassword] = useState('')
  const [state, setState] = useState<'form' | 'saving' | 'done' | 'expired'>(token ? 'form' : 'expired')
  const [error, setError] = useState<{ code?: string; status?: number } | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!token) return
    setState('saving')
    setError(null)
    try {
      const result = await authClient.resetPassword({ newPassword: password, token })
      if (!result.error) return setState('done')
      if (result.error.code === 'INVALID_TOKEN') return setState('expired')
      setError(result.error)
    } catch {
      setError({})
    }
    setState('form')
  }

  return (
    <AuthFrame aside={<GiftWall />}>
      {state === 'done' ? (
        <div role="status">
          <AuthTitle title={t.resetDoneTitle}>{t.resetDoneBody}</AuthTitle>
          <Button asChild size="lg" className="w-full">
            <a href="/sign-in">{t.signIn}</a>
          </Button>
        </div>
      ) : state === 'expired' ? (
        <div role="alert">
          <AuthTitle title={t.resetExpiredTitle}>{t.resetExpiredBody}</AuthTitle>
          <Button asChild size="lg" className="w-full">
            <a href="/forgot-password">{t.resetNewLink}</a>
          </Button>
        </div>
      ) : (
        <>
          <AuthTitle title={t.resetTitle} />
          <form onSubmit={handleSubmit} className="space-y-5">
            <PasswordField
              help={t.passwordHelp}
              value={password}
              onValue={setPassword}
              required
              minLength={8}
              autoComplete="new-password"
            />
            {error && <AuthError>{authErrorText(error, t)}</AuthError>}
            <Button type="submit" size="lg" className="w-full" disabled={state === 'saving'}>
              {state === 'saving' ? t.resetSaving : t.resetSave}
            </Button>
          </form>
        </>
      )}
    </AuthFrame>
  )
}
