'use client'

import { Button } from '@winandwin/ui'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { signIn } from '@/lib/auth-client'
import { useApp } from '@/lib/i18n/app-lang-context'
import { AuthError } from './auth-frame'
import { AUTH_TEXT } from './text'

/**
 * Google sign-in, then the divider before the email form. `enabled` comes from
 * the page's server component, which checks that the Google keys exist.
 * callbackURL: /dashboard for sign-in, /onboarding for new accounts.
 */
export function GoogleSignIn({ callbackURL, enabled }: { callbackURL: string; enabled: boolean }) {
  const t = AUTH_TEXT[useApp().lang]
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)

  if (!enabled) return null

  async function handleClick() {
    setLoading(true)
    setFailed(false)
    try {
      // On success better-auth leaves the page; an answer here is a failure
      const result = await signIn.social({ provider: 'google', callbackURL })
      if (!result?.error) return
    } catch {
      // Same message as a refused request
    }
    setFailed(true)
    setLoading(false)
  }

  return (
    <div className="mb-6 space-y-4">
      <Button type="button" variant="outline" size="lg" onClick={handleClick} disabled={loading} className="w-full">
        {loading ? <Loader2 className="animate-spin" /> : <GoogleGlyph />}
        {loading ? t.googleBusy : t.google}
      </Button>
      {failed && <AuthError>{t.googleError}</AuthError>}
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        {t.or}
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  )
}

/** Google's own mark, in its own colours. */
function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.48h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.185l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.71H.957v2.332A8.997 8.997 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.168 6.656 3.58 9 3.58z"
      />
    </svg>
  )
}
