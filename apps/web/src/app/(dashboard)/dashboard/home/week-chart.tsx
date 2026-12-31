'use client'

import { Card, cn } from '@winandwin/ui'
import { useEffect, useState } from 'react'
import { type AnalyticsData, fetchAnalytics } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantId } from '@/lib/merchant-context'
import { formatNumber, HOME_TEXT } from './text'

type Week = AnalyticsData['weeklyActivity']

export function WeekChart({ className }: { className?: string }) {
  const { lang } = useApp()
  const t = HOME_TEXT[lang]
  const merchantId = useMerchantId()
  const [week, setWeek] = useState<Week | 'loading' | 'error'>('loading')

  useEffect(() => {
    let cancelled = false
    fetchAnalytics(merchantId, 'week')
      .then((data) => !cancelled && setWeek(data.weeklyActivity))
      .catch(() => !cancelled && setWeek('error'))
    return () => {
      cancelled = true
    }
  }, [merchantId])

  const days = Array.isArray(week) ? week : []
  const max = Math.max(...days.map((d) => d.count), 1)
  const locale = lang === 'fr' ? 'fr-FR' : 'en-GB'

  return (
    <Card className={cn('flex flex-col p-5 sm:p-6', className)}>
      <h2 className="text-lg">{t.week}</h2>
      {week === 'loading' ? (
        <div className="skeleton mt-4 h-40" />
      ) : week === 'error' || days.every((d) => d.count === 0) ? (
        <p className="flex h-44 items-center text-[15px] text-muted-foreground">
          {week === 'error' ? t.weekError : t.weekEmpty}
        </p>
      ) : (
        <ol className="mt-4 grid h-44 grid-cols-7 gap-2 sm:gap-3">
          {days.map(({ date, count }, i) => {
            const today = i === days.length - 1
            const day = new Date(date)
            return (
              <li key={date} className="flex min-w-0 flex-col items-center gap-1.5 text-[13px]">
                <div className="flex w-full flex-1 flex-col items-center justify-end gap-1">
                  <span className="font-semibold tabular-nums">{formatNumber(count, lang)}</span>
                  <span
                    aria-hidden="true"
                    className={cn('w-full max-w-12 rounded-t-md', today ? 'bg-foreground' : 'bg-azure')}
                    style={{ height: `${Math.max((count / max) * 100, 2)}%`, maxHeight: 'calc(100% - 1.5rem)' }}
                  />
                </div>
                <time dateTime={date} className={cn(today ? 'font-semibold' : 'text-muted-foreground')}>
                  <span className="sr-only">{day.toLocaleDateString(locale, { dateStyle: 'long', timeZone: 'UTC' })}</span>
                  <span aria-hidden="true">{day.toLocaleDateString(locale, { weekday: 'short', timeZone: 'UTC' })}</span>
                </time>
              </li>
            )
          })}
        </ol>
      )}
    </Card>
  )
}
