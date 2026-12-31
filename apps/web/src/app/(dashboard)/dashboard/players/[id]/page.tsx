'use client'

import { Button } from '@winandwin/ui'
import { ArrowLeft, Mail, Phone } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { EmptyState } from '@/components/app-ui'
import { ApiError, fetchPlayerDetail, type PlayerCoupon, type PlayerDetail } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantId } from '@/lib/merchant-context'
import { couponState } from '../../coupons/_ui/coupon'
import { formatDate, formatNumber, formatRelative } from '../../coupons/_ui/format'
import { LoadError } from '../../coupons/_ui/list-controls'
import type { Lang } from '../../coupons/_ui/text'
import { ConditionList, CouponPill, Ticket } from '../../coupons/_ui/ticket'
import { PlayerTag, PlayerTile } from '../player-badge'
import { PLAYERS_TEXT, type PlayersText } from '../text'
import { Timeline } from './timeline'

export default function PlayerDetailPage() {
  const { lang } = useApp()
  const t = PLAYERS_TEXT[lang]
  const merchantId = useMerchantId()
  const { id } = useParams<{ id: string }>()
  const [detail, setDetail] = useState<PlayerDetail | null>(null)
  const [error, setError] = useState<'missing' | 'failed' | null>(null)

  const load = useCallback(() => {
    setError(null)
    fetchPlayerDetail(merchantId, id).then(setDetail, (reason) =>
      setError(reason instanceof ApiError && reason.status === 404 ? 'missing' : 'failed'),
    )
  }, [merchantId, id])

  useEffect(load, [load])

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href="/dashboard/players"
        className="-ml-2 inline-flex h-11 items-center gap-1.5 rounded-lg px-2 text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring sm:h-9"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {t.back}
      </Link>
      {error === 'missing' ? (
        <EmptyState
          title={t.notFoundTitle}
          action={
            <Button asChild variant="outline">
              <Link href="/dashboard/players">{t.allPlayers}</Link>
            </Button>
          }
        >
          {t.notFoundBody}
        </EmptyState>
      ) : error ? (
        <LoadError onRetry={load} lang={lang} />
      ) : detail ? (
        <Profile detail={detail} t={t} lang={lang} />
      ) : (
        <ProfileSkeleton />
      )}
    </div>
  )
}

function Profile({ detail, t, lang }: { detail: PlayerDetail; t: PlayersText; lang: Lang }) {
  const { player, plays, coupons } = detail
  const isOpen = (coupon: PlayerCoupon) => ['ready', 'early'].includes(couponState(coupon))
  const toUse = coupons.filter(isOpen)
  const others = coupons.filter((coupon) => !isOpen(coupon))
  const figures = [
    { label: t.colPlays, value: formatNumber(player.totalPlays, lang) },
    { label: t.colWins, value: formatNumber(player.totalWins, lang) },
    { label: t.colWinRate, value: `${player.winRate} %` },
    { label: t.colPoints, value: formatNumber(player.points, lang) },
  ]

  return (
    <>
      <header className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-start gap-4 p-5 sm:items-center sm:p-6">
          <PlayerTile id={player.id} name={player.name ?? player.email} className="size-14 rounded-xl text-xl sm:size-20 sm:text-3xl" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="min-w-0 break-words text-2xl leading-tight sm:text-3xl">
                {player.name ?? player.email ?? t.anonymous}
              </h1>
              <PlayerTag player={player} t={t} />
            </div>
            <p className="mt-1 text-[15px] text-muted-foreground">
              {t.clientSince} {formatDate(player.createdAt, lang)}, {t.lastSeen} {formatRelative(player.lastSeenAt, lang)}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-5 text-[15px] font-medium">
              {player.email && <Contact Icon={Mail} href={`mailto:${player.email}`} label={player.email} />}
              {player.phone && <Contact Icon={Phone} href={`tel:${player.phone}`} label={player.phone} />}
            </div>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-px border-t border-border bg-border sm:grid-cols-4">
          {figures.map((figure) => (
            <div key={figure.label} className="flex flex-col-reverse bg-card px-5 py-3.5 sm:px-6">
              <dt className="text-sm text-muted-foreground">{figure.label}</dt>
              <dd className="font-display text-2xl font-bold tabular-nums">{figure.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section aria-labelledby="timeline-title" className="order-2 lg:order-1">
          <h2 id="timeline-title" className="mb-4 text-xl">
            {t.timelineTitle}
          </h2>
          <Timeline plays={plays} coupons={coupons} t={t} lang={lang} />
        </section>

        <aside className="order-1 space-y-8 lg:order-2">
          {toUse.length > 0 && (
            <section aria-labelledby="to-use-title">
              <h2 id="to-use-title" className="text-xl">
                {t.toUseTitle}
              </h2>
              <p className="mb-4 text-[15px] text-muted-foreground">{t.toUseBody}</p>
              <CouponTickets coupons={toUse} t={t} lang={lang} />
            </section>
          )}
          {(others.length > 0 || toUse.length === 0) && (
            <section aria-labelledby="others-title" className={others.length === 0 ? 'max-lg:hidden' : undefined}>
              <h2 id="others-title" className="mb-4 text-xl">
                {toUse.length > 0 ? t.otherCoupons : t.coupons}
              </h2>
              {others.length > 0 ? (
                <CouponTickets coupons={others} t={t} lang={lang} />
              ) : (
                <p className="text-[15px] text-muted-foreground">{t.noCoupons}</p>
              )}
            </section>
          )}
        </aside>
      </div>
    </>
  )
}

function Contact({ Icon, href, label }: { Icon: typeof Mail; href: string; label: string }) {
  return (
    <a
      href={href}
      className="inline-flex min-h-11 min-w-0 items-center gap-1.5 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring sm:min-h-8"
    >
      <Icon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      <span className="truncate">{label}</span>
    </a>
  )
}

function CouponTickets({ coupons, t, lang }: { coupons: PlayerCoupon[]; t: PlayersText; lang: Lang }) {
  return (
    <ul className="space-y-3">
      {coupons.map((coupon) => {
        const state = couponState(coupon)
        const open = state === 'ready' || state === 'early'
        return (
          <li key={coupon.id}>
            <Ticket
              stub={
                <div className="flex items-center justify-between gap-3 px-5 py-3">
                  <span className="font-mono font-bold tracking-wide">{coupon.code}</span>
                  {open && (
                    <Button asChild size="sm" variant="outline" className="max-sm:h-11">
                      <Link href={`/dashboard/coupons?code=${encodeURIComponent(coupon.code)}`}>{t.openAtCounter}</Link>
                    </Button>
                  )}
                </div>
              }
            >
              <div className="space-y-3 px-5 py-4">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-display text-lg font-bold leading-snug">{coupon.prizeName}</p>
                    <CouponPill state={state} lang={lang} />
                  </div>
                  {coupon.prizeDescription && <p className="text-sm text-muted-foreground">{coupon.prizeDescription}</p>}
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {state === 'used' && coupon.redeemedAt
                      ? `${t.redeemedAt} ${formatDate(coupon.redeemedAt, lang)}`
                      : state === 'early'
                        ? `${t.validFrom} ${formatDate(coupon.validFrom, lang)}`
                        : `${t.validUntil} ${formatDate(coupon.validUntil, lang)}`}
                  </p>
                </div>
                {open && <ConditionList conditions={coupon.redemptionConditions} lang={lang} />}
              </div>
            </Ticket>
          </li>
        )
      })}
    </ul>
  )
}

function ProfileSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <div className="skeleton h-56 rounded-2xl sm:h-52" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="skeleton h-80 rounded-xl" />
        <div className="skeleton h-40 rounded-xl" />
      </div>
    </div>
  )
}
