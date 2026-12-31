'use client'

import { Button, cn } from '@winandwin/ui'
import { Delete } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import styles from '@/app/(dashboard)/dashboard/coupons/_ui/ticket.module.css'
import type { ValidateText } from './text'
import type { PinResult } from './use-coupon'

const MIN_LENGTH = 4
const MAX_LENGTH = 6
/** The server blocks for one minute after 10 attempts. */
const LOCK_SECONDS = 60

export function PinPad({ onSubmit, t }: { onSubmit: (pin: string) => Promise<PinResult>; t: ValidateText }) {
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<'wrong' | 'failed' | null>(null)
  const [lockedFor, setLockedFor] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const locked = lockedFor > 0

  function edit(change: (current: string) => string) {
    if (busy || locked) return
    setError(null)
    setPin((current) => change(current).replace(/\D/g, '').slice(0, MAX_LENGTH))
  }

  useEffect(() => {
    if (!locked) return
    const timer = setTimeout(() => setLockedFor((seconds) => seconds - 1), 1000)
    return () => clearTimeout(timer)
  }, [locked, lockedFor])

  // inputMode="none" keeps the phone keyboard closed: the pad below replaces it
  useEffect(() => {
    if (!locked) inputRef.current?.focus({ preventScroll: true })
  }, [locked])

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (pin.length < MIN_LENGTH || busy || locked) return
    setBusy(true)
    const result = await onSubmit(pin)
    if (result === 'ok' || result === 'changed') return
    navigator.vibrate?.([50, 60, 50])
    setBusy(false)
    setPin('')
    if (result === 'limited') setLockedFor(LOCK_SECONDS)
    else setError(result)
    inputRef.current?.focus({ preventScroll: true })
  }

  const message = locked
    ? `${t.locked} ${lockedFor} ${t.seconds}`
    : error === 'wrong'
      ? t.wrongPin
      : error === 'failed'
        ? t.pinFailed
        : null

  return (
    <form onSubmit={handleSubmit} className="px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
      <label htmlFor="pin" className="font-semibold">
        {t.pinLabel}
      </label>
      <div key={error ?? 'clean'} className={cn(error && styles.shake)}>
        <input
          id="pin"
          ref={inputRef}
          type="text"
          inputMode="none"
          autoComplete="off"
          data-1p-ignore
          data-lpignore="true"
          value={pin}
          readOnly={busy || locked}
          onChange={(event) => edit(() => event.target.value)}
          placeholder="····"
          aria-invalid={Boolean(error)}
          aria-describedby="pin-message"
          className={cn(
            'mt-2 h-14 w-full rounded-xl border-2 bg-card text-center font-mono text-3xl font-bold tracking-[0.4em] [text-indent:0.4em] [-webkit-text-security:disc] placeholder:text-input focus-visible:border-foreground focus-visible:outline-none',
            message ? 'border-destructive' : 'border-input',
          )}
        />
      </div>
      <p
        id="pin-message"
        role="alert"
        className={cn(
          'flex min-h-9 items-center justify-center text-center text-[15px] tabular-nums',
          message ? 'font-semibold text-destructive' : 'text-muted-foreground',
        )}
      >
        {message ?? t.pinHelp}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
          <PadKey key={digit} label={`${t.digit} ${digit}`} disabled={locked} onPress={() => edit((p) => p + digit)}>
            {digit}
          </PadKey>
        ))}
        <PadKey label={t.clear} quiet disabled={locked || !pin} onPress={() => edit(() => '')}>
          C
        </PadKey>
        <PadKey label={`${t.digit} 0`} disabled={locked} onPress={() => edit((p) => `${p}0`)}>
          0
        </PadKey>
        <PadKey label={t.erase} quiet disabled={locked || !pin} onPress={() => edit((p) => p.slice(0, -1))}>
          <Delete className="size-6" />
        </PadKey>
      </div>
      <Button
        type="submit"
        disabled={pin.length < MIN_LENGTH || busy || locked}
        className="mt-4 h-14 w-full rounded-xl text-lg disabled:bg-secondary disabled:text-muted-foreground disabled:opacity-100"
      >
        {busy ? t.submitting : t.submit}
      </Button>
    </form>
  )
}

function PadKey({
  label,
  quiet,
  disabled,
  onPress,
  children,
}: { label: string; quiet?: boolean; disabled?: boolean; onPress: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      // Keep the focus in the PIN field, so a real keyboard still works
      onPointerDown={(event) => event.preventDefault()}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onPress}
      className={cn(
        'inline-flex h-13 touch-manipulation select-none items-center justify-center rounded-xl font-display text-2xl font-bold transition-[background-color,transform] duration-100 active:scale-95 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40',
        quiet ? 'text-muted-foreground hover:bg-secondary' : 'bg-secondary hover:bg-input active:bg-input',
      )}
    >
      {children}
    </button>
  )
}
