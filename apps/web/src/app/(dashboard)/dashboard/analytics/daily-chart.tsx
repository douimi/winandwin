'use client'

import { cn } from '@winandwin/ui'
import { useState } from 'react'
import type { AnalyticsData } from '@/lib/api'
import type { Lang } from '@/lib/i18n/app-text'
import { niceMax } from './insights'
import type { AnalyticsText } from './text'

const PLOT_HEIGHT = 176

/** Plays per day, last 7 days. Values are read by hovering, focusing, or in the table. */
export function DailyChart({ days, text, lang }: { days: AnalyticsData['weeklyActivity']; text: AnalyticsText; lang: Lang }) {
  const t = text.playing
  const [active, setActive] = useState<number | null>(null)
  const locale = lang === 'fr' ? 'fr-FR' : 'en-GB'
  // The API counts days in UTC
  const formatDay = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))
  const number = new Intl.NumberFormat(locale)
  const plays = (n: number) => text.plays(number.format(n), n === 1)
  const full = (date: string) => formatDay(date, { weekday: 'long', day: 'numeric', month: 'long' })

  const highest = Math.max(...days.map((day) => day.count), 0)
  const max = niceMax(highest)
  const last = days.length - 1
  // Today is not over: it can win "best day", never lose a comparison
  const best = highest > 0 ? days.findIndex((day) => day.count === highest) : -1

  return (
    <div>
      <h3 className="text-base">{t.chart}</h3>
      <p className="text-[13px] text-muted-foreground">
        {best >= 0 ? t.bestDay(full(days[best]?.date ?? ''), plays(highest)) : t.quiet} {t.chartNote}
      </p>

      <div className="relative mt-6 pl-8">
        {[max, max / 2, 0].map((tick) => (
          <div
            key={tick}
            aria-hidden="true"
            className="absolute left-0 right-0 flex items-center gap-2 text-xs tabular-nums text-muted-foreground"
            style={{ top: PLOT_HEIGHT * (1 - tick / max) - 8 }}
          >
            <span className="w-6 text-right">{number.format(tick)}</span>
            <span className="h-px flex-1 bg-border" />
          </div>
        ))}
        <div className="relative flex" onMouseLeave={() => setActive(null)}>
          {days.map((day, i) => {
            const ongoing = i === last
            const height = (day.count / max) * PLOT_HEIGHT
            return (
              <button
                key={day.date}
                type="button"
                aria-label={`${full(day.date)} : ${plays(day.count)}${ongoing ? ` (${t.ongoing})` : ''}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(i)}
                className="group relative flex min-w-0 flex-1 cursor-default flex-col items-stretch rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex items-end justify-center" style={{ height: PLOT_HEIGHT }}>
                  <span
                    className={cn(
                      'relative w-6 rounded-t-[4px] transition-opacity duration-150',
                      ongoing ? 'bg-azure/45' : 'bg-azure',
                      active !== null && active !== i && 'opacity-50',
                    )}
                    style={{ height: day.count > 0 ? Math.max(height, 3) : 0 }}
                  >
                    {(i === best || ongoing) && day.count > 0 && active === null && (
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs font-semibold tabular-nums">
                        {number.format(day.count)}
                      </span>
                    )}
                  </span>
                </span>
                <span className="block pt-2 text-xs capitalize text-muted-foreground group-focus-visible:text-foreground">
                  {formatDay(day.date, { weekday: 'short' }).replace('.', '')}
                  {ongoing && <span className="block normal-case">{t.ongoing}</span>}
                </span>
                {active === i && (
                  <span
                    className={cn(
                      'pointer-events-none absolute z-10 whitespace-nowrap rounded-lg bg-foreground px-3 py-2 text-left text-xs text-background shadow-md',
                      i < 2 ? 'left-0' : i > last - 2 ? 'right-0' : 'left-1/2 -translate-x-1/2',
                    )}
                    style={{ top: Math.max(PLOT_HEIGHT - height - 60, -24) }}
                  >
                    <span className="block text-sm font-bold">{plays(day.count)}</span>
                    {full(day.date)}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <details className="mt-4 text-sm">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold underline-offset-4 hover:underline sm:min-h-0">
          {t.table}
        </summary>
        <table className="mt-2 w-full max-w-sm">
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              <th className="py-1.5 font-medium">{t.day}</th>
              <th className="py-1.5 text-right font-medium">{t.playsLabel}</th>
            </tr>
          </thead>
          <tbody>
            {days.map((day, i) => (
              <tr key={day.date} className="border-b border-border last:border-0">
                <td className="py-1.5 first-letter:uppercase">
                  {full(day.date)}
                  {i === last && ` (${t.ongoing})`}
                </td>
                <td className="py-1.5 text-right font-semibold tabular-nums">{number.format(day.count)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
