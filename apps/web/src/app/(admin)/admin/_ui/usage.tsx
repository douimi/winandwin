import { cn } from '@winandwin/ui'
import { formatNumber } from '@/app/(dashboard)/dashboard/coupons/_ui/format'
import type { AdminText, Lang } from '../../admin-text'
import { usagePercent } from './merchant-health'

/** Games played this month against the plan's limit. */
export function Usage({
  playsThisMonth,
  monthlyLimit,
  txt,
  lang,
  className,
}: {
  playsThisMonth: number
  monthlyLimit: number | null
  txt: AdminText
  lang: Lang
  className?: string
}) {
  const percent = usagePercent({ playsThisMonth, monthlyLimit })
  const tone = percent === null || percent < 80 ? 'bg-azure' : percent < 100 ? 'bg-amber' : 'bg-destructive'
  return (
    <div className={cn('min-w-0', className)}>
      <p className="flex items-baseline justify-between gap-3 text-sm tabular-nums">
        <span>
          <span className="font-semibold">{formatNumber(playsThisMonth, lang)}</span>
          <span className="text-muted-foreground">
            {' / '}
            {monthlyLimit ? formatNumber(monthlyLimit, lang) : txt.unlimited.toLowerCase()}
          </span>
        </span>
        {percent !== null && (
          <span className={percent >= 80 ? 'font-semibold' : 'text-muted-foreground'}>{percent} %</span>
        )}
      </p>
      {percent !== null && (
        <div aria-hidden="true" className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
          <div className={cn('h-full rounded-full', tone)} style={{ width: `${Math.min(percent, 100)}%` }} />
        </div>
      )}
    </div>
  )
}
