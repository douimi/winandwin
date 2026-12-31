import { Card, cn } from '@winandwin/ui'
import type { UsageStats } from '@/lib/api'
import { PRICES, type Tier } from './plans'
import type { UpgradeText } from './text'

type State = 'ok' | 'near' | 'projected' | 'over'

/** Plays by the end of the month at the current pace; null in the first days, too early to tell. */
function projectedPlays(played: number, now: Date): number | null {
  const day = now.getUTCDate()
  const days = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).getUTCDate()
  return day < 5 ? null : Math.round((played / day) * days)
}

export function UsageCard({
  tier,
  usage,
  text,
  locale,
}: { tier: Tier; usage: UsageStats | 'error' | null; text: UpgradeText; locale: string }) {
  const price = PRICES[tier]
  return (
    <Card className="grid gap-6 p-5 sm:p-8 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10">
      <div>
        <h2 className="text-base font-semibold text-muted-foreground">{text.current}</h2>
        <p className="font-display text-4xl font-bold leading-tight tracking-tight">{text.names[tier]}</p>
        <p className="mt-1 text-[15px]">{price === null ? text.custom : `${price} MAD ${text.perMonth}`}</p>
      </div>
      <div className="md:border-l md:border-border md:pl-10">
        <h2 className="text-base font-semibold text-muted-foreground">{text.usage}</h2>
        {usage === null ? (
          <div aria-hidden="true" className="mt-2 space-y-3">
            <div className="skeleton h-8 w-48" />
            <div className="skeleton h-3" />
          </div>
        ) : usage === 'error' ? (
          <p className="mt-1 text-[15px]">{text.usageError}</p>
        ) : (
          <Usage usage={usage} text={text} locale={locale} />
        )}
      </div>
    </Card>
  )
}

function Usage({ usage, text, locale }: { usage: UsageStats; text: UpgradeText; locale: string }) {
  const format = new Intl.NumberFormat(locale).format
  const { playsThisMonth: played, monthlyLimit: limit } = usage
  const now = new Date()
  const nextMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1))
  const renewal = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(nextMonth)

  if (limit === null) {
    return <p className="font-display text-2xl font-bold tracking-tight">{text.usageUnlimited(format(played))}</p>
  }

  const share = limit > 0 ? played / limit : 1
  const projected = projectedPlays(played, now)
  const state: State =
    share >= 1 ? 'over' : share >= 0.8 ? 'near' : projected !== null && projected > limit ? 'projected' : 'ok'

  return (
    <>
      <p className="font-display text-2xl font-bold tracking-tight">{text.usageOf(format(played), format(limit))}</p>
      <div
        role="progressbar"
        aria-label={text.usage}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(played, limit)}
        className={cn(
          'mt-3 h-3 overflow-hidden rounded-full',
          state === 'ok' ? 'bg-azure-soft' : state === 'over' ? 'bg-destructive-soft' : 'bg-warning-soft',
        )}
      >
        <div
          className={cn(
            'h-full rounded-full',
            state === 'ok' ? 'bg-azure' : state === 'over' ? 'bg-destructive' : 'bg-warning',
          )}
          style={{ width: `${Math.min(share, 1) * 100}%`, minWidth: played > 0 ? 12 : 0 }}
        />
      </div>
      <p className="mt-3 text-[15px]">
        {state === 'projected' ? text.states.projected(format(projected ?? 0)) : text.states[state]}{' '}
        <span className="text-muted-foreground">{text.renews(renewal)}</span>
      </p>
    </>
  )
}
