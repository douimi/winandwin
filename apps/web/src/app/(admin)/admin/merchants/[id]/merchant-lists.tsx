'use client'

import { Button } from '@winandwin/ui'
import { type ReactNode, useState } from 'react'
import { GameTile, Pill } from '@/components/app-ui'
import type { AdminMerchantDetail } from '@/lib/admin-api'
import type { CouponState } from '@/app/(dashboard)/dashboard/coupons/_ui/coupon'
import { formatDate, formatNumber, formatRelative } from '@/app/(dashboard)/dashboard/coupons/_ui/format'
import { CouponPill } from '@/app/(dashboard)/dashboard/coupons/_ui/ticket'
import { useAdmin } from '../../../admin-lang-context'
import { Panel, PanelEmpty } from '../../_ui/panel'
import { MERCHANTS_TEXT } from '../text'

const FIRST_ROWS = 6

/** Panel that opens on its first rows; the rest is one tap away. */
function ShortList({
  title,
  count,
  empty,
  note,
  rows,
}: { title: string; count: number; empty: string; note?: string; rows: ReactNode[] }) {
  const { lang } = useAdmin()
  const [all, setAll] = useState(false)
  return (
    <Panel title={title} count={count}>
      {rows.length === 0 ? (
        <PanelEmpty>{empty}</PanelEmpty>
      ) : (
        <>
          <ul className="divide-y divide-border">{all ? rows : rows.slice(0, FIRST_ROWS)}</ul>
          {!all && rows.length > FIRST_ROWS && (
            <div className="border-t border-border p-2">
              <Button type="button" variant="ghost" className="h-11 w-full" onClick={() => setAll(true)}>
                {MERCHANTS_TEXT[lang].showMore} ({rows.length})
              </Button>
            </div>
          )}
          {note && <p className="border-t border-border px-5 py-3 text-sm text-muted-foreground">{note}</p>}
        </>
      )}
    </Panel>
  )
}

const ROW = 'flex items-center gap-3 px-5 py-3'

export function MerchantGames({ games }: { games: AdminMerchantDetail['games'] }) {
  const { lang } = useAdmin()
  const t = MERCHANTS_TEXT[lang]
  return (
    <ShortList
      title={t.gamesTitle}
      count={games.length}
      empty={t.gamesEmpty}
      rows={games.map((game) => (
        <li key={game.id} className={ROW}>
          <GameTile type={game.type} className="size-10" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{game.name}</p>
            <p className="text-sm text-muted-foreground">
              {formatNumber(game.playsCount, lang)} {game.playsCount === 1 ? t.play : t.plays}
            </p>
          </div>
          <Pill tone={game.status === 'active' ? 'success' : 'neutral'}>{t.gameStatus[game.status] ?? game.status}</Pill>
        </li>
      ))}
    />
  )
}

export function MerchantPlayers({
  players,
  total,
}: { players: AdminMerchantDetail['recentPlayers']; total: number }) {
  const { lang } = useAdmin()
  const t = MERCHANTS_TEXT[lang]
  return (
    <ShortList
      title={t.playersTitle}
      count={total}
      empty={t.playersEmpty}
      note={total > players.length ? `${t.playersShown} ${formatNumber(total, lang)}` : undefined}
      rows={players.map((player) => (
        <li key={player.id} className={ROW}>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{player.name ?? player.email ?? t.anonymous}</p>
            {player.name && player.email && (
              <p className="truncate text-sm text-muted-foreground">{player.email}</p>
            )}
          </div>
          <div className="shrink-0 text-right text-sm">
            <p className="tabular-nums">
              <span className="font-semibold">{player.totalPlays}</span>{' '}
              {player.totalPlays === 1 ? t.play : t.plays}, {player.totalWins}{' '}
              {player.totalWins === 1 ? t.win : t.wins}
            </p>
            <p className="text-muted-foreground">{formatRelative(player.lastSeenAt, lang)}</p>
          </div>
        </li>
      ))}
    />
  )
}

const COUPON_STATES: Record<string, CouponState> = { redeemed: 'used', expired: 'expired', revoked: 'revoked' }

function adminCouponState(coupon: AdminMerchantDetail['coupons'][number]): CouponState {
  const known = COUPON_STATES[coupon.status]
  if (known) return known
  return new Date(coupon.validUntil).getTime() < Date.now() ? 'expired' : 'ready'
}

export function MerchantCoupons({ coupons }: { coupons: AdminMerchantDetail['coupons'] }) {
  const { lang } = useAdmin()
  const t = MERCHANTS_TEXT[lang]
  return (
    <ShortList
      title={t.couponsTitle}
      count={coupons.length}
      empty={t.couponsEmpty}
      rows={coupons.map((coupon) => (
        <li key={coupon.id} className={ROW}>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{coupon.prizeName}</p>
            <p className="truncate text-sm text-muted-foreground">
              <span className="font-mono">{coupon.code}</span>, {t.until} {formatDate(coupon.validUntil, lang)}
            </p>
          </div>
          <CouponPill state={adminCouponState(coupon)} lang={lang} />
        </li>
      ))}
    />
  )
}
