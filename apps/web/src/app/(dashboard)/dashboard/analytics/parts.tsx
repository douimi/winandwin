import { Card } from '@winandwin/ui'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import type { AnalyticsPeriod } from '@/lib/api'
import { readTrend } from './insights'
import type { AnalyticsText } from './text'

/** A question the owner asks, its answer in one sentence, then the figures behind it. */
export function Question({
  title,
  answer,
  note,
  children,
}: { title: string; answer: string; note?: ReactNode; children: ReactNode }) {
  return (
    <Card className="p-5 sm:p-8">
      <h2 className="text-base font-semibold text-muted-foreground">{title}</h2>
      <p className="mt-1 max-w-[34ch] text-balance font-display text-2xl font-bold leading-tight tracking-tight sm:max-w-[44ch] sm:text-[1.75rem]">
        {answer}
      </p>
      {note && <div className="mt-2 text-[15px]">{note}</div>}
      <div className="mt-7 sm:mt-9">{children}</div>
    </Card>
  )
}

/** How a figure compares with the period before. Silent when there is nothing fair to say. */
export function Trend({
  value,
  change,
  period,
  text,
  lead = '',
  alone,
}: {
  value: number
  change: string
  period: AnalyticsPeriod
  text: AnalyticsText
  /** What the comparison is about, when the sentence above does not say */
  lead?: string
  /** Shown when no comparison is possible */
  alone?: string
}) {
  const trend = readTrend(change, value, period)
  const before = text.before[period]
  const sentence = (comparison: string) =>
    lead ? `${lead} ${comparison.charAt(0).toLowerCase()}${comparison.slice(1)}` : comparison

  if (trend.kind === 'up') {
    return (
      <p className="flex items-start gap-1.5 font-medium text-success">
        <ArrowUpRight aria-hidden="true" className="mt-0.5 size-[18px] shrink-0" />
        {sentence(trend.pct === null ? text.delta.more(before) : text.delta.up(trend.pct, before))}
      </p>
    )
  }
  if (trend.kind === 'down') {
    return (
      <p className="flex items-start gap-1.5 font-medium text-destructive">
        <ArrowDownRight aria-hidden="true" className="mt-0.5 size-[18px] shrink-0" />
        {sentence(text.delta.down(trend.pct, before))}
      </p>
    )
  }
  const plain = trend.kind === 'same' ? sentence(text.delta.same(before)) : alone
  return plain ? <p className="text-muted-foreground">{plain}</p> : null
}

export function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline sm:min-h-0"
    >
      {children}
    </a>
  )
}
