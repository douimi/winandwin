'use client'

import type { ReactNode } from 'react'
import type { Copy } from './copy'
import { shopName, updateShop, useShop } from './shop-store'
import { type Lang, whatsAppUrl } from './text'
import { TRADE_COPY } from './trades'

/** Small pieces of the page that repeat what the visitor typed in the hero. */

export function ShopName({ lang }: { lang: Lang }) {
  const { name, trade } = useShop()
  return <>{shopName(name) || TRADE_COPY[lang][trade].placeholder}</>
}

export function FirstPrize({ lang }: { lang: Lang }) {
  const { trade } = useShop()
  const { prizes } = TRADE_COPY[lang][trade]
  return <>{prizes[0]!.name}</>
}

export function WhatsAppLink({
  lang,
  className,
  children,
  label,
}: { lang: Lang; className: string; children: ReactNode; label?: string }) {
  const { name } = useShop()
  return (
    <a
      href={whatsAppUrl(lang, shopName(name))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={className}
    >
      {children}
    </a>
  )
}

export function PlanLink({
  plan,
  className,
  children,
}: { plan: string; className: string; children: ReactNode }) {
  return (
    <a href="#contact" className={className} onClick={() => updateShop({ plan })}>
      {children}
    </a>
  )
}

const EXAMPLE_CODES = ['K7MZ2QPA', 'T4RD8WHE', 'B9XJ3NVC', 'G2LF6SYK', 'P5HC7TRM', 'W8QA4ZDJ']

/** Example coupons of the visitor's trade; the ones won on this page arrive on top. */
export function CouponList({
  lang,
  copy,
}: { lang: Lang; copy: Pick<Copy['dashboard'], 'active' | 'redeemed' | 'justNow'> }) {
  const { trade, wins } = useShop()
  const { prizes } = TRADE_COPY[lang][trade]
  return (
    <ul className="h-[336px] divide-y divide-border overflow-hidden">
      {wins.map((win) => (
        <CouponRow key={win.code} prize={win.prize} detail={copy.justNow} status={copy.active} isNew />
      ))}
      {EXAMPLE_CODES.map((code, i) => (
        <CouponRow
          key={code}
          prize={prizes[i % prizes.length]!.name}
          detail={code}
          used={i % 3 !== 0}
          status={i % 3 === 0 ? copy.active : copy.redeemed}
        />
      ))}
    </ul>
  )
}

function CouponRow({
  prize,
  detail,
  status,
  isNew,
  used,
}: { prize: string; detail: string; status: string; isNew?: boolean; used?: boolean }) {
  return (
    <li className={`flex h-14 items-center justify-between gap-3 px-4 ${isNew ? 'bg-accent' : ''}`}>
      <span className="min-w-0">
        <b className="block truncate text-sm font-semibold">{prize}</b>
        <span className="block truncate text-xs text-muted-foreground">{detail}</span>
      </span>
      <span
        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
          used ? 'bg-secondary text-secondary-foreground' : 'bg-success-soft text-success'
        }`}
      >
        {status}
      </span>
    </li>
  )
}
