'use client'

import { Button, cn } from '@winandwin/ui'
import { Ban, Check, CircleHelp, Clock, Hourglass, type LucideIcon, WifiOff, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { type ReactNode, useEffect, useState } from 'react'
import { type CouponState, couponState, readCouponCode } from '@/app/(dashboard)/dashboard/coupons/_ui/coupon'
import { formatDateTime, formatRelative, formatTime } from '@/app/(dashboard)/dashboard/coupons/_ui/format'
import { LanguageToggle } from '@/app/(dashboard)/dashboard/coupons/_ui/language-toggle'
import type { Lang } from '@/app/(dashboard)/dashboard/coupons/_ui/text'
import { ConditionList, Stamp, Ticket } from '@/app/(dashboard)/dashboard/coupons/_ui/ticket'
import styles from '@/app/(dashboard)/dashboard/coupons/_ui/ticket.module.css'
import { PinPad } from './pin-pad'
import { VALIDATE_TEXT, type ValidateText } from './text'
import { type Lookup, type PublicCoupon, useCoupon } from './use-coupon'

// Same key as the rest of the site, so a language picked elsewhere holds here
const LANG_KEY = 'winandwin_landing_lang'

/** One colour per state, readable from the other side of the counter. */
const LOOKS: Record<CouponState, { ground: string; Icon: LucideIcon }> = {
  ready: { ground: 'bg-success-soft text-foreground', Icon: Check },
  early: { ground: 'bg-amber text-foreground', Icon: Hourglass },
  used: { ground: 'bg-foreground text-white', Icon: X },
  expired: { ground: 'bg-coral text-foreground', Icon: Clock },
  revoked: { ground: 'bg-destructive text-white', Icon: Ban },
}

export function ValidateScreen({ code, browserLang }: { code: string; browserLang: Lang }) {
  const [lang, setLang] = useState(browserLang)
  const t = VALIDATE_TEXT[lang]
  const { lookup, load, redeem } = useCoupon(code)

  useEffect(() => {
    const saved = localStorage.getItem(LANG_KEY)
    if (saved === 'fr' || saved === 'en') setLang(saved)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  function changeLang(next: Lang) {
    setLang(next)
    localStorage.setItem(LANG_KEY, next)
  }

  const coupon = lookup.step === 'found' ? lookup.coupon : null
  const state = coupon ? couponState(coupon) : null
  const justRedeemed = lookup.step === 'found' && Boolean(lookup.justRedeemed)
  const ground = justRedeemed
    ? 'bg-success-soft text-white'
    : state
      ? LOOKS[state].ground
      : 'bg-background text-foreground'

  return (
    <main className={cn('relative flex min-h-dvh flex-col overflow-hidden', ground)}>
      {justRedeemed && (
        <div
          aria-hidden="true"
          className={cn('absolute left-1/2 top-1/2 -ml-[80rem] -mt-[80rem] size-[160rem] rounded-full bg-success', styles.flood)}
        />
      )}
      <header className="relative flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <p className="truncate font-display text-lg font-bold">{coupon?.merchantName ?? 'Win & Win'}</p>
        <LanguageToggle lang={lang} onChange={changeLang} />
      </header>

      <div className="relative mx-auto flex w-full max-w-[27rem] flex-1 flex-col px-4 pb-8 pt-2 sm:justify-center sm:pb-16">
        {coupon && state ? (
          <CouponView
            coupon={coupon}
            state={state}
            justRedeemed={justRedeemed}
            onPin={(pin) => redeem(coupon, pin)}
            lang={lang}
            t={t}
          />
        ) : (
          <NoCoupon step={lookup.step} code={code} onRetry={load} t={t} />
        )}
      </div>
    </main>
  )
}

/** Beside the ticket when there is a PIN to type; otherwise the state fills the screen. */
function Verdict({
  Icon,
  title,
  large,
  children,
}: { Icon: LucideIcon; title: string; large?: boolean; children?: ReactNode }) {
  if (large) {
    return (
      <div role="status" className="mb-8 mt-4 flex flex-col items-center text-center">
        <span className="inline-flex size-28 items-center justify-center rounded-2xl bg-white text-foreground">
          <Icon aria-hidden="true" className="size-16" strokeWidth={3} />
        </span>
        <h1 className="mt-6 text-[2.6rem] leading-none">{title}</h1>
        {children && <p className="mt-3 max-w-[34ch] text-base leading-snug">{children}</p>}
      </div>
    )
  }
  return (
    <div role="status" className="mb-5 flex items-center gap-4">
      <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-xl bg-white text-foreground">
        <Icon aria-hidden="true" className="size-8" strokeWidth={3} />
      </span>
      <div className="min-w-0">
        <h1 className="text-[1.75rem] leading-none sm:text-3xl">{title}</h1>
        {children && <p className="mt-1.5 text-[15px] leading-snug">{children}</p>}
      </div>
    </div>
  )
}

function verdictText(coupon: PublicCoupon, state: CouponState, justRedeemed: boolean, lang: Lang, t: ValidateText) {
  if (justRedeemed) return { title: t.doneTitle, body: t.doneBody }
  switch (state) {
    case 'ready':
      return { title: t.readyTitle, body: `${t.readyBody} ${formatDateTime(coupon.validUntil, lang)}` }
    case 'early':
      return {
        title: t.earlyTitle,
        body: `${t.earlyBody} ${formatDateTime(coupon.validFrom, lang)} (${formatRelative(coupon.validFrom, lang)})`,
      }
    case 'used':
      return {
        title: t.usedTitle,
        body:
          coupon.redeemedAt &&
          `${t.usedBody} ${formatDateTime(coupon.redeemedAt, lang)} (${formatRelative(coupon.redeemedAt, lang)})`,
      }
    case 'expired':
      return {
        title: t.expiredTitle,
        body: `${t.expiredBody} ${formatDateTime(coupon.validUntil, lang)} (${formatRelative(coupon.validUntil, lang)})`,
      }
    case 'revoked':
      return { title: t.revokedTitle, body: t.revokedBody }
  }
}

function CouponView({
  coupon,
  state,
  justRedeemed,
  onPin,
  lang,
  t,
}: {
  coupon: PublicCoupon
  state: CouponState
  justRedeemed: boolean
  onPin: Parameters<typeof PinPad>[0]['onSubmit']
  lang: Lang
  t: ValidateText
}) {
  const verdict = verdictText(coupon, state, justRedeemed, lang, t)
  const hasPad = state === 'ready' || justRedeemed

  return (
    <>
      <Verdict Icon={justRedeemed ? Check : LOOKS[state].Icon} title={verdict.title} large={!hasPad}>
        {verdict.body}
      </Verdict>
      <div className="text-foreground">
        <Ticket
          stubState={justRedeemed ? 'torn' : 'attached'}
          stamp={
            state !== 'ready' && (
              <div className={cn('absolute', justRedeemed ? 'inset-x-0 -top-7 text-center' : 'right-5 top-2')}>
                <Stamp state={state} delay={justRedeemed ? 380 : 120} className={cn(
                    state === 'used' && !justRedeemed && 'text-foreground',
                    justRedeemed && 'px-8 py-3 text-6xl',
                  )}>
                  {t.stamp[state]}
                  {justRedeemed && coupon.redeemedAt && (
                    <span className="block text-2xl">{formatTime(coupon.redeemedAt, lang)}</span>
                  )}
                </Stamp>
              </div>
            )
          }
          stub={
            hasPad ? (
              <PinPad onSubmit={onPin} t={t} />
            ) : (
              <p className="px-6 py-4 font-mono text-lg font-bold tracking-widest">{coupon.code}</p>
            )
          }
        >
          <div className="px-6 pb-6 pt-6">
            <div className={cn(state !== 'ready' && !justRedeemed && 'opacity-60')}>
              <h2 className="text-3xl leading-tight sm:text-4xl">{coupon.prizeName}</h2>
              {coupon.prizeDescription && <p className="mt-1.5 text-base">{coupon.prizeDescription}</p>}
              {hasPad && <p className="mt-1.5 font-mono text-sm text-muted-foreground">{coupon.code}</p>}
            </div>
            {hasPad && (coupon.redemptionConditions?.length ?? 0) > 0 && (
              <div className="mt-4">
                <ConditionList conditions={coupon.redemptionConditions ?? []} lang={lang} />
              </div>
            )}
          </div>
        </Ticket>
      </div>
    </>
  )
}

function NoCoupon({
  step,
  code,
  onRetry,
  t,
}: { step: Lookup['step']; code: string; onRetry: () => void; t: ValidateText }) {
  const router = useRouter()
  const [typed, setTyped] = useState(readCouponCode(code))

  if (step === 'loading') {
    return (
      <div role="status">
        <span className="sr-only">{t.loading}</span>
        <div className="mb-5 flex items-center gap-4">
          <div className="skeleton size-14" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-7 w-3/4" />
            <div className="skeleton h-4 w-1/2" />
          </div>
        </div>
        <Ticket stub={<div className="h-[27rem]" />}>
          <div className="space-y-3 p-6">
            <div className="skeleton h-9 w-4/5" />
            <div className="skeleton h-4 w-1/3" />
          </div>
        </Ticket>
      </div>
    )
  }

  if (step === 'missing') {
    return (
      <>
        <Verdict Icon={CircleHelp} title={t.missingTitle} />
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (typed === code) onRetry()
            else router.push(`/validate/${encodeURIComponent(typed)}`)
          }}
        >
          <label htmlFor="code" className="text-base">
            {t.missingBody}
          </label>
          <input
            id="code"
            value={typed}
            onChange={(event) => setTyped(readCouponCode(event.target.value))}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="mt-3 h-16 w-full rounded-xl border-2 border-input bg-card px-4 text-center font-mono text-2xl font-bold tracking-[0.12em] focus-visible:border-foreground focus-visible:outline-none"
          />
          <Button type="submit" disabled={!typed} className="mt-3 h-14 w-full rounded-xl text-base">
            {t.checkCode}
          </Button>
        </form>
      </>
    )
  }

  const limited = step === 'limited'
  return (
    <>
      <Verdict Icon={limited ? Hourglass : WifiOff} title={limited ? t.tooManyTitle : t.failedTitle}>
        {limited ? t.tooManyBody : t.failedBody}
      </Verdict>
      <Button type="button" onClick={onRetry} className="h-14 w-full rounded-xl text-base">
        {t.retry}
      </Button>
    </>
  )
}
