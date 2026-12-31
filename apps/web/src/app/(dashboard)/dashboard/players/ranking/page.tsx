'use client'

import { Button } from '@winandwin/ui'
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { EmptyState, PageHeader } from '@/components/app-ui'
import { fetchPlayerRanking, type PlayerRanking } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantId } from '@/lib/merchant-context'
import { formatNumber, formatRelative } from '../../coupons/_ui/format'
import { LoadError } from '../../coupons/_ui/list-controls'
import { PlayerTile } from '../player-badge'
import { PLAYERS_TEXT } from '../text'
import { Podium } from './podium'

export default function RankingPage() {
  const { lang } = useApp()
  const t = PLAYERS_TEXT[lang]
  const merchantId = useMerchantId()
  const [ranking, setRanking] = useState<PlayerRanking[] | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(() => {
    setFailed(false)
    fetchPlayerRanking(merchantId).then(setRanking, () => setFailed(true))
  }, [merchantId])

  useEffect(load, [load])

  const best = ranking?.[0]?.points || 1

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title={t.rankingTitle}
        description={t.rankingDescription}
        actions={
          <Button asChild variant="outline" className="max-sm:h-11">
            <Link href="/dashboard/players">{t.allPlayers}</Link>
          </Button>
        }
      />

      {failed ? (
        <LoadError onRetry={load} lang={lang} />
      ) : !ranking ? (
        <div aria-hidden="true" className="skeleton h-80 rounded-2xl sm:h-96" />
      ) : ranking.length === 0 ? (
        <EmptyState
          title={t.emptyTitle}
          action={
            <Button asChild>
              <Link href="/dashboard/games">{t.emptyAction}</Link>
            </Button>
          }
        >
          {t.rankingEmptyBody}
        </EmptyState>
      ) : (
        <>
          <Podium players={ranking.slice(0, 3)} t={t} lang={lang} />
          {ranking.length > 3 && (
            <ol
              start={4}
              className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card"
            >
              {ranking.slice(3).map((player) => (
                <li key={player.id}>
                  <Link
                    href={`/dashboard/players/${player.id}`}
                    className="grid grid-cols-[1.75rem_auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:grid-cols-[2rem_auto_minmax(0,14rem)_minmax(0,1fr)_auto] sm:px-5"
                  >
                    <span className="font-display text-lg font-bold tabular-nums text-muted-foreground">
                      {player.rank}
                    </span>
                    <PlayerTile id={player.id} name={player.name ?? player.email} />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{player.name ?? player.email ?? t.anonymous}</span>
                      <span className="block truncate text-sm text-muted-foreground">
                        {t.colLastSeen} {formatRelative(player.lastSeenAt, lang)}
                      </span>
                    </span>
                    <span aria-hidden="true" className="h-2.5 rounded-full bg-secondary max-sm:hidden">
                      <span
                        className="block h-full rounded-full bg-azure"
                        style={{ width: `${(player.points / best) * 100}%` }}
                      />
                    </span>
                    <span className="text-right text-sm text-muted-foreground sm:w-24">
                      <span className="font-display text-xl font-bold tabular-nums text-foreground">
                        {formatNumber(player.points, lang)}
                      </span>{' '}
                      <span className="max-sm:sr-only">{player.points === 1 ? t.point : t.points}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </div>
  )
}
