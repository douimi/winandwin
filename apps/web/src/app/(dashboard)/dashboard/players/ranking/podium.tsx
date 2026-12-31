import { cn } from '@winandwin/ui'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import type { PlayerRanking } from '@/lib/api'
import { formatNumber } from '../../coupons/_ui/format'
import type { Lang } from '../../coupons/_ui/text'
import type { PlayersText } from '../text'
import styles from './podium.module.css'

const STEPS = [
  { order: 'order-2', block: 'h-56 bg-amber text-foreground sm:h-72', delay: 260 },
  { order: 'order-1', block: 'h-40 bg-azure text-white sm:h-52', delay: 130 },
  { order: 'order-3', block: 'h-28 bg-coral text-foreground sm:h-36', delay: 0 },
]

/** The gift box taken apart: three of its blocks, the highest one tied with the ribbon. */
export function Podium({ players, t, lang }: { players: PlayerRanking[]; t: PlayersText; lang: Lang }) {
  return (
    <ol className="flex items-end justify-center gap-1.5 rounded-2xl border border-border bg-card px-3 pt-8 sm:gap-2 sm:px-10">
      {players.map((player, index) => {
        const step = STEPS[index]
        if (!step) return null
        const name = player.name ?? player.email ?? t.anonymous
        return (
          <li
            key={player.id}
            style={{ '--delay': `${step.delay}ms` } as CSSProperties}
            className={cn('flex min-w-0 max-w-64 flex-1 flex-col', step.order)}
          >
            <Link
              href={`/dashboard/players/${player.id}`}
              className="group rounded-t-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className={cn('block px-1 pb-3 text-center', index === 0 && 'pb-8', styles.person)}>
                <span
                  className={cn(
                    'line-clamp-2 break-words font-display font-bold leading-tight underline-offset-4 group-hover:underline',
                    index === 0 ? 'text-lg sm:text-2xl' : 'text-base sm:text-xl',
                  )}
                >
                  {name}
                </span>
                <span className="mt-0.5 block text-sm tabular-nums text-muted-foreground">
                  {formatNumber(player.points, lang)} {player.points === 1 ? t.point : t.points}
                </span>
              </span>
              <span className={cn('block', index === 0 && 'relative')}>
                {index === 0 && <Bow />}
                <span className="block overflow-hidden rounded-t-xl">
                  <span className={cn('relative flex items-end justify-center pb-3 sm:pb-5', step.block, styles.block)}>
                    {index === 0 && (
                      <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-ribbon sm:w-7" />
                    )}
                    <span
                      className={cn(
                        'relative font-display text-6xl font-bold leading-none tabular-nums sm:text-8xl',
                        index === 0 && 'rounded-lg bg-amber px-2',
                      )}
                    >
                      <span className="sr-only">{t.rank} </span>
                      {index + 1}
                    </span>
                  </span>
                </span>
              </span>
            </Link>
          </li>
        )
      })}
    </ol>
  )
}

function Bow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 80 36"
      className={cn('absolute -top-5 left-1/2 z-10 -ml-9 w-[4.5rem] fill-none stroke-ribbon', styles.person)}
      strokeWidth={8}
      strokeLinejoin="round"
    >
      <path d="M40 24C28 4 10 2 7 11s15 15 33 13Z" />
      <path d="M40 24C52 4 70 2 73 11s-15 15-33 13Z" />
    </svg>
  )
}
