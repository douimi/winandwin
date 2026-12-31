import { cn } from '@winandwin/ui'
import { Ticket } from 'lucide-react'
import type { ReactNode } from 'react'
import { GAME_BLOCKS } from '@/components/app-ui'
import type { PlayerCoupon, PlayerGamePlay } from '@/lib/api'
import { formatDate, formatTime } from '../../coupons/_ui/format'
import type { Lang } from '../../coupons/_ui/text'
import type { PlayersText } from '../text'

type Event = { id: string; at: string } & (
  | { kind: 'play'; play: PlayerGamePlay }
  | { kind: 'redeemed'; coupon: PlayerCoupon }
)

function groupByDay(plays: PlayerGamePlay[], coupons: PlayerCoupon[]) {
  const events: Event[] = plays.map((play) => ({ kind: 'play', id: play.id, at: play.playedAt, play }))
  for (const coupon of coupons) {
    if (coupon.redeemedAt) events.push({ kind: 'redeemed', id: coupon.id, at: coupon.redeemedAt, coupon })
  }
  events.sort((a, b) => b.at.localeCompare(a.at))

  const days = new Map<string, Event[]>()
  for (const event of events) {
    const day = new Date(event.at).toDateString()
    days.set(day, [...(days.get(day) ?? []), event])
  }
  return [...days.values()]
}

/** Games played and coupons used, day by day, most recent first. */
export function Timeline({
  plays,
  coupons,
  t,
  lang,
}: { plays: PlayerGamePlay[]; coupons: PlayerCoupon[]; t: PlayersText; lang: Lang }) {
  const days = groupByDay(plays, coupons)
  if (days.length === 0) return <p className="text-[15px] text-muted-foreground">{t.timelineEmpty}</p>

  return (
    <>
      <ol className="space-y-6">
        {days.map((events) => (
          <li key={events[0]?.id}>
            <h3 className="font-sans text-sm font-semibold tracking-normal text-muted-foreground">
              {formatDate(events[0]?.at ?? '', lang)}
            </h3>
            <ol className="mt-2 divide-y divide-border rounded-xl border border-border bg-card">
              {events.map((event) =>
                event.kind === 'play' ? (
                  <PlayRow key={event.id} play={event.play} t={t} lang={lang} />
                ) : (
                  <Row
                    key={`used-${event.id}`}
                    icon={<Ticket className="size-5" />}
                    iconClass="bg-success-soft text-success"
                    title={`${t.redeemed} : ${event.coupon.prizeName}`}
                    time={formatTime(event.at, lang)}
                  >
                    <span className="font-mono">{event.coupon.code}</span>
                  </Row>
                ),
              )}
            </ol>
          </li>
        ))}
      </ol>
      {plays.length >= 200 && <p className="mt-4 text-sm text-muted-foreground">{t.timelineLimit}</p>}
    </>
  )
}

function PlayRow({ play, t, lang }: { play: PlayerGamePlay; t: PlayersText; lang: Lang }) {
  const block = GAME_BLOCKS[play.gameType]
  const Icon = block?.Icon ?? Ticket
  const won = play.result === 'win'
  const actions = play.completedActions.map((action) => t.actions[action] ?? action.replace(/_/g, ' '))
  const details = [play.gameType === 'unknown' ? t.deletedGame : play.gameName, ...actions]
  return (
    <Row
      icon={<Icon className="size-5" />}
      iconClass={won ? (block?.block ?? 'bg-muted') : (block?.soft ?? 'bg-muted')}
      title={won ? `${t.won} ${[play.prizeEmoji, play.prizeName].filter(Boolean).join(' ')}` : t.lost}
      strong={won}
      time={formatTime(play.playedAt, lang)}
    >
      {details.join(', ')}
    </Row>
  )
}

function Row({
  icon,
  iconClass,
  title,
  strong = true,
  time,
  children,
}: { icon: ReactNode; iconClass: string; title: string; strong?: boolean; time: string; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <span aria-hidden="true" className={cn('inline-flex size-10 shrink-0 items-center justify-center rounded-lg', iconClass)}>
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn('block text-[15px]', strong ? 'font-semibold' : 'text-muted-foreground')}>{title}</span>
        <span className="block text-sm text-muted-foreground">{children}</span>
      </span>
      <time className="shrink-0 self-start pt-0.5 text-sm tabular-nums text-muted-foreground">{time}</time>
    </li>
  )
}
