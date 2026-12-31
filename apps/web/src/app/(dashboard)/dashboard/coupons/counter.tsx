'use client'

import { Button, cn } from '@winandwin/ui'
import { ArrowRight, ScanLine } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, type CouponWithDetails, fetchCoupons, redeemCoupon } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantId } from '@/lib/merchant-context'
import { type CouponState, couponState, readCouponCode } from './_ui/coupon'
import { formatDateTime } from './_ui/format'
import { ConditionList, Stamp, Ticket } from './_ui/ticket'
import styles from './_ui/ticket.module.css'
import { useToast } from './_ui/toast'
import { CodeScanner, useCanScan } from './code-scanner'
import { COUPONS_TEXT, type CouponsText } from './text'

type Step = 'idle' | 'searching' | 'missing' | 'failed' | 'found' | 'redeeming' | 'done'

const CODE_LENGTH = 8

const GROUNDS: Record<CouponState, string> = {
  ready: 'bg-success-soft',
  early: 'bg-warning-soft',
  used: 'bg-secondary',
  expired: 'bg-destructive-soft',
  revoked: 'bg-destructive-soft',
}

/** The counter: a code goes in, the ticket comes out, one tap redeems it. */
export function Counter({ initialCode, onRedeemed }: { initialCode: string; onRedeemed: () => void }) {
  const { lang } = useApp()
  const t = COUPONS_TEXT[lang]
  const merchantId = useMerchantId()
  const [code, setCode] = useState(initialCode)
  const [step, setStep] = useState<Step>('idle')
  const [coupon, setCoupon] = useState<CouponWithDetails | null>(null)
  const [scanning, setScanning] = useState(false)
  const canScan = useCanScan()
  const { toast, notify } = useToast(lang)
  const sectionRef = useRef<HTMLElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const actionRef = useRef<HTMLButtonElement>(null)
  const lookupId = useRef(0)

  const lookUp = useCallback(
    async (value: string) => {
      const id = ++lookupId.current
      setCoupon(null)
      setStep('searching')
      try {
        const result = await fetchCoupons({ merchantId, search: value, pageSize: 100 })
        if (id !== lookupId.current) return
        const match = result.data.find((c) => c.code.toUpperCase() === value)
        setCoupon(match ?? null)
        setStep(match ? 'found' : 'missing')
        if (match && window.matchMedia('(max-width: 1023px)').matches) {
          // Close the phone keyboard and bring the ticket and its button on screen
          if (window.matchMedia('(pointer: coarse)').matches) inputRef.current?.blur()
          requestAnimationFrame(() => sectionRef.current?.scrollIntoView({ block: 'start' }))
        }
      } catch {
        if (id === lookupId.current) setStep('failed')
      }
    },
    [merchantId],
  )

  // Search by itself once the code is complete; Enter works for any length
  useEffect(() => {
    lookupId.current++
    setCoupon(null)
    setStep('idle')
    if (code.length < CODE_LENGTH) return
    const timer = setTimeout(() => lookUp(code), 250)
    return () => clearTimeout(timer)
  }, [code, lookUp])

  // No autofocus on touch screens: the keyboard would cover the page
  useEffect(() => {
    if (window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus({ preventScroll: true })
  }, [])

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    // Enter never redeems directly: it moves to the button, so nobody redeems by accident
    if (step === 'found') actionRef.current?.focus()
    else if (code && step !== 'searching') lookUp(code)
  }

  async function handleRedeem() {
    if (!coupon) return
    setStep('redeeming')
    try {
      await redeemCoupon(coupon.id)
      setCoupon({ ...coupon, status: 'redeemed', redeemedAt: new Date().toISOString() })
      setStep('done')
      navigator.vibrate?.(60)
      onRedeemed()
    } catch (error) {
      if (error instanceof ApiError && error.status === 400) {
        notify('error', t.notRedeemable)
        lookUp(coupon.code)
      } else {
        notify('error', t.actionFailed)
        setStep('found')
      }
    }
  }

  function reset() {
    setCode('')
    inputRef.current?.focus()
  }

  const state = coupon ? couponState(coupon) : null
  const done = step === 'done'
  const canRedeem = state === 'ready' || state === 'early'

  return (
    <section
      ref={sectionRef}
      aria-label={t.codeLabel}
      className={cn(
        'relative scroll-mt-18 overflow-hidden rounded-2xl p-4 transition-colors duration-300 sm:p-8',
        state ? GROUNDS[state] : 'bg-azure-soft',
      )}
    >
      {done && (
        <div
          aria-hidden="true"
          className={cn('absolute left-1/2 top-1/2 -ml-[75rem] -mt-[75rem] size-[150rem] rounded-full bg-success', styles.flood)}
        />
      )}
      <div className="relative grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,1fr)_24rem] lg:grid-rows-[auto_1fr]">
        <form onSubmit={handleSubmit} className={cn(done && 'text-white')}>
          <label htmlFor="coupon-code" className="font-display text-xl font-bold">
            {t.codeLabel}
          </label>
          <div className="mt-3 flex gap-2">
            <input
              id="coupon-code"
              ref={inputRef}
              type="text"
              value={code}
              onChange={(event) => setCode(readCouponCode(event.target.value))}
              aria-describedby="coupon-code-help"
              autoComplete="off"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
              className="h-16 w-full min-w-0 rounded-xl border-2 border-input bg-card px-4 font-mono text-[1.6rem] font-bold tracking-[0.12em] text-foreground transition-colors focus-visible:border-foreground focus-visible:outline-none sm:text-3xl"
            />
            {!state && (
              <Button
                type="submit"
                variant="ink"
                disabled={!code || step === 'searching'}
                aria-label={t.search}
                className="h-16 w-16 shrink-0 rounded-xl [&_svg]:size-6"
              >
                <ArrowRight />
              </Button>
            )}
          </div>
          <p id="coupon-code-help" className={cn('mt-2 text-[15px]', done ? 'text-white' : 'text-foreground/75', state && 'max-lg:sr-only')}>
            {t.codeHelp}
          </p>
          {canScan && !state && (
            <Button type="button" variant="outline" className="mt-4 h-12 w-full sm:w-auto" onClick={() => setScanning(true)}>
              <ScanLine />
              {t.scan}
            </Button>
          )}
        </form>

        <div className={cn('lg:row-span-2', !coupon && 'max-lg:hidden')}>
          <CounterTicket coupon={coupon} state={state} code={code} justDone={done} t={t} />
        </div>

        <div aria-live="polite" className={cn('flex flex-col lg:justify-end', done && 'text-white')}>
          <Verdict step={step} state={state} coupon={coupon} code={code} t={t} />
          {step === 'failed' && (
            <Button type="button" variant="outline" className="mt-4 h-12 sm:self-start" onClick={() => lookUp(code)}>
              {t.retry}
            </Button>
          )}
          {state && (
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              {canRedeem && !done && (
                <Button
                  ref={actionRef}
                  type="button"
                  variant={state === 'ready' ? 'default' : 'outline'}
                  disabled={step === 'redeeming'}
                  onClick={handleRedeem}
                  className="h-14 px-8 text-base"
                >
                  {step === 'redeeming' ? t.redeeming : state === 'ready' ? t.redeem : t.redeemAnyway}
                </Button>
              )}
              <Button
                type="button"
                variant={canRedeem ? 'ghost' : 'outline'}
                disabled={step === 'redeeming'}
                onClick={reset}
                className={cn('h-14 px-6 text-base text-foreground', canRedeem && 'hover:bg-foreground/5')}
              >
                {t.another}
              </Button>
            </div>
          )}
        </div>
      </div>

      {scanning && (
        <CodeScanner
          t={t}
          lang={lang}
          onClose={() => setScanning(false)}
          onCode={(value) => {
            setScanning(false)
            setCode(readCouponCode(value))
          }}
        />
      )}
      {toast}
    </section>
  )
}

function CounterTicket({
  coupon,
  state,
  code,
  justDone,
  t,
}: {
  coupon: CouponWithDetails | null
  state: CouponState | null
  code: string
  justDone: boolean
  t: CouponsText
}) {
  const { lang } = useApp()
  return (
    <Ticket
      stamp={
        state &&
        state !== 'ready' && (
          <Stamp
            key={state}
            state={state}
            delay={justDone ? 260 : 0}
            className={cn('absolute -top-6 right-5', state === 'used' && !justDone && 'text-foreground')}
          >
            {t.stamp[state]}
          </Stamp>
        )
      }
      stub={
        <div className={cn(
            'flex min-h-16 justify-between gap-x-3 px-6 py-3',
            // The stamp takes the right side
            state && state !== 'ready' ? 'flex-col items-start' : 'items-center',
          )}>
          <span className="font-mono text-lg font-bold tracking-wider">
            {code || <span className="text-muted-foreground/50">········</span>}
          </span>
          {coupon && (
            <span className="max-w-full truncate text-sm text-muted-foreground">
              {coupon.playerName ?? coupon.playerEmail ?? t.anonymous}
            </span>
          )}
        </div>
      }
    >
      <div className="flex min-h-40 flex-col justify-center gap-3 px-6 py-6">
        {coupon ? (
          <>
            <div>
              <p className="font-display text-3xl font-bold leading-tight tracking-tight">{coupon.prizeName}</p>
              {coupon.prizeDescription && (
                <p className="mt-1 text-[15px] text-muted-foreground">{coupon.prizeDescription}</p>
              )}
            </div>
            <ConditionList conditions={coupon.redemptionConditions} lang={lang} />
          </>
        ) : (
          <>
            <div aria-hidden="true" className="space-y-2.5">
              <div className="h-7 w-3/4 rounded-md bg-secondary" />
              <div className="h-4 w-1/2 rounded-md bg-secondary" />
            </div>
            <p className="text-[15px] text-muted-foreground">{t.blank}</p>
          </>
        )}
      </div>
    </Ticket>
  )
}

function Verdict({
  step,
  state,
  coupon,
  code,
  t,
}: { step: Step; state: CouponState | null; coupon: CouponWithDetails | null; code: string; t: CouponsText }) {
  const { lang } = useApp()
  let title = ''
  let body = ''

  if (step === 'searching') title = t.searching
  else if (step === 'missing') {
    title = t.missingTitle
    body = /[IO01]/.test(code) ? `${t.missingBody} ${t.missingLetters}` : t.missingBody
  } else if (step === 'failed') {
    title = t.failedTitle
    body = t.failedBody
  } else if (step === 'done' && coupon) {
    title = t.doneTitle
    body = `${t.doneBody} ${coupon.prizeName}`
  } else if (coupon && state === 'ready') {
    title = t.readyTitle
    body = `${t.readyBody} ${formatDateTime(coupon.validUntil, lang)}`
  } else if (coupon && state === 'early') {
    title = t.earlyTitle
    body = `${t.earlyBody} ${formatDateTime(coupon.validFrom, lang)}. ${t.earlyNote}`
  } else if (coupon && state === 'used') {
    title = t.usedTitle
    body = coupon.redeemedAt ? `${t.usedBody} ${formatDateTime(coupon.redeemedAt, lang)}` : ''
  } else if (coupon && state === 'expired') {
    title = t.expiredTitle
    body = `${t.expiredBody} ${formatDateTime(coupon.validUntil, lang)}`
  } else if (state === 'revoked') {
    title = t.revokedTitle
    body = t.revokedBody
  }

  if (!title) return null
  return (
    <div>
      <p className={cn('font-display font-bold leading-tight tracking-tight', step === 'done' ? 'text-4xl' : 'text-2xl')}>
        {title}
      </p>
      {body && <p className="mt-1 max-w-[52ch] text-base">{body}</p>}
    </div>
  )
}
