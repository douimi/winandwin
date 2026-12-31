import { cn } from '@winandwin/ui'
import { Pill } from '@/components/app-ui'
import { daysSince } from '../coupons/_ui/format'
import type { PlayersText } from './text'

const BLOCKS = ['bg-azure-soft text-azure-ink', 'bg-amber-soft text-amber-ink', 'bg-coral-soft text-coral-ink', 'bg-ribbon-soft text-ribbon-ink']

/** Initials on one of the logo colours; a player always keeps the same one. */
export function PlayerTile({ id, name, className }: { id: string; name: string | null; className?: string }) {
  const sum = [...id].reduce((total, char) => total + char.charCodeAt(0), 0)
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean)
  const initials = words.slice(0, 2).map((word) => word.charAt(0).toUpperCase()).join('')
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center rounded-lg font-display text-sm font-bold',
        BLOCKS[sum % BLOCKS.length],
        className,
      )}
    >
      {initials || '?'}
    </span>
  )
}

const NEW_DAYS = 7
const AWAY_DAYS = 30

/** New this week, or a returning customer not seen for a month. */
export function PlayerTag({
  player,
  t,
}: { player: { createdAt: string; lastSeenAt: string; totalPlays: number }; t: PlayersText }) {
  if (daysSince(player.createdAt) < NEW_DAYS) return <Pill tone="success">{t.tagNew}</Pill>
  if (player.totalPlays > 1 && daysSince(player.lastSeenAt) > AWAY_DAYS) return <Pill tone="warning">{t.tagAway}</Pill>
  return null
}
