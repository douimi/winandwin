'use client'

import Link from 'next/link'
import { Pill } from '@/components/app-ui'
import type { AdminStats } from '@/lib/admin-api'
import { formatNumber, formatRelative } from '../../(dashboard)/dashboard/coupons/_ui/format'
import { useAdmin } from '../admin-lang-context'
import { Panel, PanelEmpty } from './_ui/panel'
import { OVERVIEW_TEXT } from './text'

export function PlatformFigures({ stats }: { stats: AdminStats | null }) {
  const { lang } = useAdmin()
  const t = OVERVIEW_TEXT[lang]
  if (!stats) return <div aria-hidden="true" className="skeleton h-96 rounded-xl" />

  const n = (value: number) => formatNumber(value, lang)
  const merchantNotes = [
    stats.newMerchantsThisWeek > 0 && `+${n(stats.newMerchantsThisWeek)} ${t.thisWeek}`,
    stats.disabledMerchants > 0 && `${n(stats.disabledMerchants)} ${t.disabled}`,
  ].filter(Boolean)
  const lines = [
    { value: stats.gamesPlayedThisWeek, label: t.playsWeek },
    { value: stats.gamesPlayedThisMonth, label: t.playsMonth },
    { value: stats.totalMerchants, label: t.merchants, note: merchantNotes.join(', ') },
    { value: stats.totalPlayers, label: t.players },
    { value: stats.totalCouponsGenerated, label: t.coupons },
    { value: stats.totalCouponsRedeemed, label: t.redeemed },
  ]
  return (
    <Panel title={t.platform}>
      <p className="flex items-baseline gap-2 px-5 pt-4">
        <span className="font-display text-6xl font-bold leading-none tabular-nums tracking-tight">
          {n(stats.gamesPlayedToday)}
        </span>
        <span className="text-[15px] text-muted-foreground">{t.playsToday}</span>
      </p>
      <ul className="mt-3 divide-y divide-border px-5 pb-2">
        {lines.map((line) => (
          <li key={line.label} className="flex items-baseline justify-between gap-4 py-2.5 text-[15px]">
            <span>
              <span className="text-muted-foreground">{line.label}</span>
              {line.note && <span className="block text-sm text-muted-foreground">{line.note}</span>}
            </span>
            <span className="font-display text-lg font-bold tabular-nums">{n(line.value)}</span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

export function TopMerchants({ stats }: { stats: AdminStats | null }) {
  const { lang } = useAdmin()
  const t = OVERVIEW_TEXT[lang]
  if (!stats) return <div aria-hidden="true" className="skeleton h-72 rounded-xl" />
  const most = stats.topMerchants[0]?.plays || 1
  return (
    <Panel title={t.top}>
      {stats.topMerchants.length === 0 ? (
        <PanelEmpty>{t.topEmpty}</PanelEmpty>
      ) : (
        <ol className="divide-y divide-border">
          {stats.topMerchants.map((merchant) => (
            <li key={merchant.id}>
              <Link
                href={`/admin/merchants/${merchant.id}`}
                className="block px-5 py-3 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              >
                <span className="flex items-baseline justify-between gap-4">
                  <span className="truncate font-semibold">{merchant.name}</span>
                  <span className="font-display text-lg font-bold tabular-nums">{formatNumber(merchant.plays, lang)}</span>
                </span>
                <span aria-hidden="true" className="mt-1.5 block h-2 rounded-full bg-secondary">
                  <span
                    className="block h-full rounded-full bg-azure"
                    style={{ width: `${(merchant.plays / most) * 100}%` }}
                  />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  )
}

export function LatestGames({ stats }: { stats: AdminStats | null }) {
  const { lang } = useAdmin()
  const t = OVERVIEW_TEXT[lang]
  if (!stats) return <div aria-hidden="true" className="skeleton h-72 rounded-xl" />
  return (
    <Panel title={t.activity}>
      {stats.recentActivity.length === 0 ? (
        <PanelEmpty>{t.activityEmpty}</PanelEmpty>
      ) : (
        <ul className="divide-y divide-border">
          {stats.recentActivity.map((play) => (
            <li key={play.id}>
              <Link
                href={`/admin/merchants/${play.merchantId}`}
                className="flex min-h-11 items-center gap-3 px-5 py-2 text-[15px] transition-colors hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              >
                <span className="min-w-0 flex-1 truncate">{play.merchantName}</span>
                <Pill tone={play.result === 'win' ? 'success' : 'neutral'}>
                  {play.result === 'win' ? t.won : t.lost}
                </Pill>
                <span className="w-28 text-right text-sm text-muted-foreground">
                  {formatRelative(play.playedAt, lang)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
