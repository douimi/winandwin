'use client'

import type { ReactNode } from 'react'
import { Segmented } from '@/components/app-ui'
import { Logo } from '@/components/logo'
import { useApp } from '@/lib/i18n/app-lang-context'
import type { Lang } from '@/lib/i18n/app-text'
import { AUTH_TEXT } from './text'

/** Form on the left; from `lg`, a full-height picture of the product on the right. */
export function AuthFrame({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  const { lang, setLang } = useApp()
  const t = AUTH_TEXT[lang]
  return (
    <div className="grid min-h-dvh bg-card lg:grid-cols-2">
      <div className="flex flex-col px-5 py-5 sm:px-10 sm:py-7">
        <header className="flex items-center justify-between gap-4">
          <a href="/" aria-label={t.home} className="rounded-md">
            <Logo className="h-12" priority />
          </a>
          <Segmented<Lang>
            label={t.language}
            value={lang}
            onChange={setLang}
            options={[
              { value: 'fr', label: 'FR' },
              { value: 'en', label: 'EN' },
            ]}
          />
        </header>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">{children}</main>
      </div>
      <div className="relative hidden lg:block">
        <div className="sticky top-0 h-dvh overflow-hidden">{aside}</div>
      </div>
    </div>
  )
}

export function AuthTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-7">
      <h1 className="text-4xl leading-tight">{title}</h1>
      {children && <p className="mt-2 text-base text-muted-foreground">{children}</p>}
    </div>
  )
}

export function AuthError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-lg bg-destructive-soft px-4 py-3 text-[15px] text-destructive">
      {children}
    </p>
  )
}

/** The logo's gift box, wall-size: one block per game, and the coupon they lead to. */
export function GiftWall() {
  return (
    <div aria-hidden="true" className="relative grid size-full grid-cols-2 grid-rows-2">
      <GiftBlock className="bg-coral">
        <rect x="22" y="40" width="56" height="42" rx="3" />
        <path d="M16 28h68v14H16zM50 28v54M50 28C36 28 30 20 34 14s14 0 16 14c2-14 12-20 16-14s-2 14-16 14Z" />
      </GiftBlock>
      <GiftBlock className="bg-azure">
        <circle cx="50" cy="52" r="34" />
        <circle cx="50" cy="52" r="7" />
        <path d="M50 18v27M50 59v27M16 52h27M57 52h27M26 28l19 19M55 57l19 19M74 28 55 47M45 57 26 76M43 8h14l-7 11Z" />
      </GiftBlock>
      <GiftBlock className="bg-amber">
        <rect x="12" y="26" width="76" height="48" rx="5" />
        <path d="M37 26v48M63 26v48M19 42h10l-6 16M45 42h10l-6 16M71 42h10l-6 16" />
      </GiftBlock>
      <GiftBlock className="bg-raspberry">
        <path d="M12 30h76v13a7 7 0 0 0 0 14v13H12V57a7 7 0 0 0 0-14ZM62 30v6M62 42v6M62 54v6M62 66v4M24 45h26M24 56h16" />
      </GiftBlock>
      <span className="absolute inset-y-0 left-1/2 w-[7%] origin-top -translate-x-1/2 bg-ribbon transition-transform duration-700 ease-out starting:scale-y-0" />
      <span className="absolute inset-x-0 top-1/2 h-[4.5%] origin-left -translate-y-1/2 bg-ribbon transition-transform delay-200 duration-700 ease-out starting:scale-x-0" />
    </div>
  )
}

function GiftBlock({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 100 100"
        className="w-1/2 max-w-52 fill-none stroke-foreground"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {children}
      </svg>
    </div>
  )
}
