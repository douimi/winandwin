'use client'

import { useEffect, useState } from 'react'
import type { Copy } from './copy'

/** Signed-in visitors get their dashboard in place of "sign in" and "sign up". */
export function AccountLinks({ copy, compact }: { copy: Copy['nav']; compact?: boolean }) {
  const [signedIn, setSignedIn] = useState(false)

  useEffect(() => {
    let current = true
    async function check() {
      try {
        const response = await fetch('/api/auth/check', { credentials: 'include' })
        const data = (await response.json()) as { authenticated: boolean }
        if (current) setSignedIn(data.authenticated)
      } catch {
        // Offline: keep the signed-out links, both lead somewhere useful
      }
    }
    check()
    // Browser back after signing in restores this page without reloading it
    const onPageShow = (event: PageTransitionEvent) => event.persisted && check()
    window.addEventListener('pageshow', onPageShow)
    return () => {
      current = false
      window.removeEventListener('pageshow', onPageShow)
    }
  }, [])

  const button =
    'inline-flex h-11 items-center justify-center whitespace-nowrap rounded-lg bg-foreground px-4 text-[15px] font-semibold text-background transition-colors hover:bg-foreground/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground'
  const quiet =
    'inline-flex h-11 items-center whitespace-nowrap px-3 text-[15px] font-medium hover:underline hover:underline-offset-4'

  if (signedIn) {
    return (
      <a href="/dashboard" className={button}>
        {copy.account}
      </a>
    )
  }
  return (
    <>
      <a href="/sign-in" className={compact ? `${quiet} -ml-3` : quiet}>
        {copy.signIn}
      </a>
      <a href="/sign-up" className={button}>
        {copy.signUp}
      </a>
    </>
  )
}
