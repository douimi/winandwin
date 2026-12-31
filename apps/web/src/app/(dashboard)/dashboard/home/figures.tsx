'use client'

import { Card, cn } from '@winandwin/ui'
import Link from 'next/link'
import type { StatsOverview, UsageStats } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { formatNumber, HOME_TEXT } from './text'

export function Figures({ stats }: { stats: StatsOverview }) {
  const { lang } = useApp()
  const t = HOME_TEXT[lang]
  const totals = [
    [t.plays, stats.gamesPlayed],
    [t.actions, stats.actionsCompleted],
    [t.redeemed, stats.couponsRedeemed],
  ] as const

  return (
    <Card className="flex flex-col p-5 sm:p-6">
      <h2 className="text-lg">{t.figures}</h2>
      <p className="mt-3 flex items-baseline gap-2.5">
        <span className="font-display text-6xl font-bold leading-none tracking-tight tabular-nums">
          {formatNumber(stats.activePlayersToday, lang)}
        </span>
        <span className="text-[15px] font-medium">{stats.activePlayersToday === 1 ? t.todayOne : t.today}</span>
      </p>
      <h3 className="mt-6 font-sans text-sm font-medium tracking-normal text-muted-foreground">{t.since}</h3>
      <dl className="mt-1 divide-y divide-border">
        {totals.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-[15px]">{label}</dt>
            <dd className="font-display text-xl font-bold tabular-nums">{formatNumber(value, lang)}</dd>
          </div>
        ))}
      </dl>
      <Link
        href="/dashboard/analytics"
        className="mt-auto inline-flex min-h-11 items-center self-start pt-2 text-sm font-semibold underline decoration-input underline-offset-4 hover:decoration-foreground"
      >
        {t.allStats}
      </Link>
    </Card>
  )
}

export function Quota({ usage }: { usage: UsageStats }) {
  const { lang } = useApp()
  const t = HOME_TEXT[lang]
  const { playsThisMonth, monthlyLimit, percentUsed } = usage
  const level = percentUsed >= 100 ? 'full' : percentUsed > 70 ? 'high' : 'ok'

  return (
    <Card className="flex flex-col p-5 sm:p-6">
      <h2 className="text-lg">{t.quota}</h2>
      <p className="mt-3 font-display text-4xl font-bold leading-none tabular-nums">{formatNumber(playsThisMonth, lang)}</p>
      <p className="mt-1.5 text-[15px] text-muted-foreground">
        {monthlyLimit ? t.quotaOf(formatNumber(monthlyLimit, lang)) : t.quotaUnlimited}
      </p>
      {monthlyLimit !== null && (
        <div
          role="progressbar"
          aria-label={t.quota}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(percentUsed, 100)}
          className="mt-4 h-2.5 overflow-hidden rounded-full bg-secondary"
        >
          <div
            className={cn(
              'h-full min-w-2.5 rounded-full',
              level === 'full' ? 'bg-destructive' : level === 'high' ? 'bg-amber' : 'bg-foreground',
            )}
            style={{ width: `${Math.min(percentUsed, 100)}%` }}
          />
        </div>
      )}
      {level !== 'ok' && (
        <p className={cn('mt-3 text-sm font-medium', level === 'full' ? 'text-destructive' : 'text-warning')}>
          {level === 'full' ? t.quotaFull : t.quotaHigh(percentUsed)}
        </p>
      )}
      {(usage.tier === 'free' || level !== 'ok') && (
        <Link
          href="/dashboard/upgrade"
          className="mt-auto inline-flex min-h-11 items-center self-start pt-2 text-sm font-semibold underline decoration-input underline-offset-4 hover:decoration-foreground"
        >
          {t.seePlans}
        </Link>
      )}
    </Card>
  )
}
