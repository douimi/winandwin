'use client'

import { Button } from '@winandwin/ui'
import { Trophy } from 'lucide-react'
import Link from 'next/link'
import { useCallback, useState } from 'react'
import { EmptyState, PageHeader, Segmented } from '@/components/app-ui'
import { fetchPlayers, type PlayerListPage, type PlayerSortField } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantId, useMerchantTier } from '@/lib/merchant-context'
import { hasFeature } from '@/lib/tier-features'
import { downloadCsv, fetchAllPages } from '../coupons/_ui/csv'
import { formatNumber } from '../coupons/_ui/format'
import { ExportButton, LoadError, Pagination, SearchField, SortSelect } from '../coupons/_ui/list-controls'
import { useToast } from '../coupons/_ui/toast'
import { type ListQuery, usePagedList } from '../coupons/_ui/use-paged-list'
import { PlayerCards, PlayerTable, PlayersSkeleton, winRate } from './player-list'
import { PLAYERS_TEXT } from './text'

type PlayerQuery = ListQuery<PlayerSortField>

const INITIAL: PlayerQuery = { page: 1, pageSize: 20, sort: 'totalPlays', dir: 'desc', search: '' }

export default function PlayersPage() {
  const { lang } = useApp()
  const t = PLAYERS_TEXT[lang]
  const merchantId = useMerchantId()
  const canExport = hasFeature(useMerchantTier(), 'players.export')
  const [exporting, setExporting] = useState(false)
  const { toast, notify } = useToast(lang)

  const load = useCallback(
    ({ search, ...query }: PlayerQuery) => fetchPlayers({ merchantId, ...query, search: search || undefined }),
    [merchantId],
  )
  const list = usePagedList<PlayerSortField, PlayerQuery, PlayerListPage>(load, INITIAL)
  const { query, update, data, loading } = list

  async function handleExport() {
    setExporting(true)
    try {
      const rows = await fetchAllPages((page, pageSize) => load({ ...query, page, pageSize }))
      downloadCsv(
        lang === 'fr' ? 'joueurs' : 'players',
        [t.colName, t.colEmail, t.colPlays, t.colWins, t.colWinRate, t.colLastSeen, t.colJoined],
        rows.map((p) => [
          p.name ?? t.anonymous,
          p.email,
          p.totalPlays,
          p.totalWins,
          `${winRate(p)}%`,
          p.lastSeenAt,
          p.createdAt,
        ]),
      )
    } catch {
      notify('error', t.exportFailed)
    } finally {
      setExporting(false)
    }
  }

  const players = data?.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.title}
        description={t.description}
        actions={
          <>
            <ExportButton
              allowed={canExport}
              busy={exporting}
              disabled={!data?.stats.totalPlayers}
              onClick={handleExport}
              lang={lang}
            />
            <Button asChild variant="ink" className="max-sm:h-11">
              <Link href="/dashboard/players/ranking">
                <Trophy />
                {t.podiumLink}
              </Link>
            </Button>
          </>
        }
      />

      <Figures stats={data?.stats} />

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <Segmented<PlayerSortField | ''>
          label={t.viewLabel}
          value={query.dir === 'desc' ? query.sort : ''}
          onChange={(sort) => sort && update({ sort, dir: 'desc' })}
          options={[
            { value: 'totalPlays', label: t.viewLoyal },
            { value: 'lastSeenAt', label: t.viewRecent },
            { value: 'createdAt', label: t.viewNew },
            { value: 'totalWins', label: t.viewLucky },
          ]}
        />
        <div className="flex flex-1 flex-col gap-3 sm:flex-row xl:justify-end">
          <SearchField
            label={t.searchLabel}
            value={list.searchText}
            onChange={list.setSearchText}
            lang={lang}
            className="flex-1 xl:max-w-sm"
          />
          <SortSelect
            value={query.sort}
            dir={query.dir}
            onChange={(sort, dir) => update({ sort, dir })}
            options={[
              { value: 'totalPlays', label: t.colPlays },
              { value: 'totalWins', label: t.colWins },
              { value: 'points', label: t.colPoints },
              { value: 'lastSeenAt', label: t.colLastSeen },
              { value: 'createdAt', label: t.colJoined },
              { value: 'name', label: t.colName },
              { value: 'email', label: t.colEmail },
            ]}
            lang={lang}
          />
        </div>
      </div>

      {list.failed ? (
        <LoadError onRetry={list.reload} lang={lang} />
      ) : !data ? (
        <PlayersSkeleton />
      ) : players.length === 0 ? (
        <EmptyState
          title={query.search ? t.noMatchTitle : t.emptyTitle}
          action={
            query.search ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  list.setSearchText('')
                  update({ search: '' })
                }}
              >
                {t.noMatchAction}
              </Button>
            ) : (
              <Button asChild>
                <Link href="/dashboard/games">{t.emptyAction}</Link>
              </Button>
            )
          }
        >
          {query.search ? t.noMatchBody : t.emptyBody}
        </EmptyState>
      ) : (
        <div aria-busy={loading} className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
          <PlayerCards players={players} t={t} lang={lang} />
          <PlayerTable players={players} t={t} lang={lang} sort={query.sort} dir={query.dir} onSort={list.toggleSort} />
          <div className="mt-5">
            <Pagination
              pagination={data.pagination}
              onPage={(page) => update({ page })}
              onPageSize={(pageSize) => update({ pageSize })}
              lang={lang}
            />
          </div>
        </div>
      )}
      {toast}
    </div>
  )
}

/** Totals over the whole search result, not just the page shown. */
function Figures({ stats }: { stats: PlayerListPage['stats'] | undefined }) {
  const { lang } = useApp()
  const t = PLAYERS_TEXT[lang]
  const rate = stats && stats.totalPlays > 0 ? Math.round((stats.totalWins / stats.totalPlays) * 100) : 0
  const figures = [
    { value: stats && formatNumber(stats.totalPlayers, lang), label: t.players },
    { value: stats && formatNumber(stats.totalPlays, lang), label: t.plays },
    { value: stats && formatNumber(stats.totalWins, lang), label: t.wins },
    { value: stats && `${rate} %`, label: t.winRate },
  ]
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
      {figures.map((figure) => (
        <div key={figure.label} className="flex flex-col-reverse bg-card px-5 py-4">
          <dt className="text-sm text-muted-foreground">{figure.label}</dt>
          <dd className="font-display text-3xl font-bold leading-tight tabular-nums">
            {figure.value ?? <span className="skeleton my-1 block h-7 w-14" />}
          </dd>
        </div>
      ))}
    </dl>
  )
}
