import { cn } from '@winandwin/ui'
import type { CSSProperties, ReactNode } from 'react'
import { Pill } from '@/components/app-ui'
import type { CouponState } from './coupon'
import { type Lang, UI_TEXT } from './text'
import styles from './ticket.module.css'

/** A ticket in two parts joined by a perforation, so the stub can be torn off. */
export function Ticket({
  children,
  stub,
  stubState = 'attached',
  stamp,
}: {
  children: ReactNode
  stub?: ReactNode
  stubState?: 'attached' | 'torn'
  /** Placed from the perforation, over both parts (their notches would clip it inside). */
  stamp?: ReactNode
}) {
  const notchAt = (y: string) => ({ '--notch-y': y }) as CSSProperties
  return (
    <div>
      <div className="ticket rounded-t-2xl bg-card" style={notchAt('100%')}>
        {children}
      </div>
      {stamp && <div className="relative z-10 h-0">{stamp}</div>}
      {stub && (
        <div
          className={cn('ticket -mt-px rounded-b-2xl bg-card', stubState === 'torn' && styles.torn)}
          style={notchAt('0%')}
          inert={stubState === 'torn'}
        >
          <div aria-hidden="true" className="mx-5 border-t-2 border-dashed border-input" />
          {stub}
        </div>
      )}
    </div>
  )
}

const STAMP_TONES: Record<CouponState, string> = {
  ready: 'text-success',
  used: 'text-success',
  early: 'text-warning',
  expired: 'text-destructive',
  revoked: 'text-destructive',
}

export function Stamp({
  state,
  children,
  delay = 0,
  className,
}: { state: CouponState; children: ReactNode; delay?: number; className?: string }) {
  return (
    <span
      style={{ '--delay': `${delay}ms` } as CSSProperties}
      className={cn(
        'inline-block -rotate-10 rounded-lg border-4 border-current bg-card px-3 py-1 text-center font-display text-2xl font-bold leading-tight',
        STAMP_TONES[state],
        styles.stamp,
        className,
      )}
    >
      {children}
    </span>
  )
}

const PILL_TONES = {
  ready: 'success',
  early: 'warning',
  used: 'neutral',
  expired: 'neutral',
  revoked: 'danger',
} as const

export function CouponPill({ state, lang }: { state: CouponState; lang: Lang }) {
  return <Pill tone={PILL_TONES[state]}>{UI_TEXT[lang].state[state]}</Pill>
}

export function ConditionList({ conditions, lang }: { conditions: string[]; lang: Lang }) {
  if (conditions.length === 0) return null
  return (
    <div className="rounded-lg bg-warning-soft px-3.5 py-3 text-left">
      <p className="text-sm font-semibold text-warning">{UI_TEXT[lang].conditions}</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[15px] marker:text-warning">
        {conditions.map((condition) => (
          <li key={condition}>{condition}</li>
        ))}
      </ul>
    </div>
  )
}
