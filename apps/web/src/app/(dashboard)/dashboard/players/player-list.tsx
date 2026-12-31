import Link from 'next/link'
import type { PlayerData, PlayerSortField } from '@/lib/api'
import { formatDate, formatNumber, formatRelative } from '../coupons/_ui/format'
import { SortHeader } from '../coupons/_ui/list-controls'
import type { Lang } from '../coupons/_ui/text'
import { PlayerTag, PlayerTile } from './player-badge'
import type { PlayersText } from './text'

export function winRate(player: { totalPlays: number; totalWins: number }) {
  return player.totalPlays > 0 ? Math.round((player.totalWins / player.totalPlays) * 100) : 0
}

interface ListProps {
  players: PlayerData[]
  t: PlayersText
  lang: Lang
}

function Identity({ player, t }: { player: PlayerData; t: PlayersText }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <PlayerTile id={player.id} name={player.name ?? player.email} />
      <span className="min-w-0">
        <span className="flex items-center gap-2">
          <span className="truncate text-[15px] font-semibold">{player.name ?? player.email ?? t.anonymous}</span>
          <PlayerTag player={player} t={t} />
        </span>
        {player.name && player.email && (
          <span className="block truncate text-sm text-muted-foreground">{player.email}</span>
        )}
      </span>
    </span>
  )
}

/** Phones: one tap opens the profile. */
export function PlayerCards({ players, t, lang }: ListProps) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card md:hidden">
      {players.map((player) => (
        <li key={player.id}>
          <Link
            href={`/dashboard/players/${player.id}`}
            className="flex items-center gap-3 px-4 py-3 transition-colors active:bg-secondary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          >
            <span className="min-w-0 flex-1">
              <Identity player={player} t={t} />
              <span className="mt-1 block pl-[3.25rem] text-sm text-muted-foreground">
                {t.colLastSeen} {formatRelative(player.lastSeenAt, lang)}
              </span>
            </span>
            <span className="shrink-0 text-right">
              <span className="block font-display text-2xl font-bold leading-none tabular-nums">
                {formatNumber(player.totalPlays, lang)}
              </span>
              <span className="text-xs text-muted-foreground">{t.colPlays.toLowerCase()}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function PlayerTable({
  players,
  t,
  lang,
  sort,
  dir,
  onSort,
}: ListProps & { sort: PlayerSortField; dir: 'asc' | 'desc'; onSort: (field: PlayerSortField) => void }) {
  const mostPlays = Math.max(1, ...players.map((p) => p.totalPlays))
  const header = (field: PlayerSortField, label: string) => (
    <SortHeader active={sort === field} dir={dir} onSort={() => onSort(field)}>
      {label}
    </SortHeader>
  )
  return (
    <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
      <table className="w-full text-sm">
        <thead className="border-b border-border">
          <tr className="[&>th:first-child]:pl-5">
            {header('name', t.colPlayer)}
            {header('totalPlays', t.colPlays)}
            {header('totalWins', t.colWins)}
            {header('lastSeenAt', t.colLastSeen)}
            {header('createdAt', t.colJoined)}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {players.map((player) => (
            <tr key={player.id} className="relative transition-colors hover:bg-background [&>td:first-child]:pl-5 [&>td]:px-3 [&>td]:py-2.5">
              <td className="max-w-80">
                {/* The link covers the whole row */}
                <Link
                  href={`/dashboard/players/${player.id}`}
                  className="block after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
                >
                  <Identity player={player} t={t} />
                </Link>
              </td>
              <td>
                <span className="flex items-center gap-3">
                  <span className="w-8 text-right font-display text-lg font-bold tabular-nums">{player.totalPlays}</span>
                  <span aria-hidden="true" className="h-2 w-24 rounded-full bg-secondary max-lg:hidden">
                    <span
                      className="block h-full rounded-full bg-azure"
                      style={{ width: `${(player.totalPlays / mostPlays) * 100}%` }}
                    />
                  </span>
                </span>
              </td>
              <td className="whitespace-nowrap tabular-nums">
                <span className="font-semibold">{player.totalWins}</span>{' '}
                <span className="text-muted-foreground">({winRate(player)} %)</span>
              </td>
              <td className="whitespace-nowrap" title={formatDate(player.lastSeenAt, lang)}>
                {formatRelative(player.lastSeenAt, lang)}
              </td>
              <td className="whitespace-nowrap text-muted-foreground">{formatDate(player.createdAt, lang)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function PlayersSkeleton() {
  return (
    <div aria-hidden="true" className="divide-y divide-border rounded-xl border border-border bg-card">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
        <div key={n} className="flex h-16 items-center gap-3 px-5">
          <div className="skeleton size-10" />
          <div className="space-y-2">
            <div className="skeleton h-4 w-36" />
            <div className="skeleton h-3 w-48" />
          </div>
        </div>
      ))}
    </div>
  )
}
