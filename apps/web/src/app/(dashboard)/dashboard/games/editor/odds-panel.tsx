'use client'

import { Button, cn } from '@winandwin/ui'
import { Dices } from 'lucide-react'
import { type ReactNode, useMemo, useRef, useState } from 'react'
import { useApp } from '@/lib/i18n/app-lang-context'
import { averageWins, PLAYERS, playOneDay, toWholeCustomers } from './odds'
import type { PrizeDraft } from './prize-model'
import { EDITOR_TEXT } from './text'

const COLOURS = ['bg-azure', 'bg-amber', 'bg-coral', 'bg-success', 'bg-raspberry', 'bg-ribbon']
const colourOf = (index: number) => COLOURS[index % COLOURS.length]

/**
 * 100 customers as 100 dots: the average day, or one day really drawn.
 * `children` is the control that sets the global rate.
 */
export function OddsPanel({
  globalWinRate,
  prizes,
  children,
}: { globalWinRate: number; prizes: PrizeDraft[]; children: ReactNode }) {
  const t = EDITOR_TEXT[useApp().lang]
  const grid = useRef<HTMLDivElement>(null)
  const [sample, setSample] = useState<(number | null)[] | null>(null)

  const odds = JSON.stringify([
    globalWinRate,
    prizes.map((p) => [p.winRate, p.maxTotal, p.maxPerDay, p.totalWon]),
  ])
  // biome-ignore lint/correctness/useExhaustiveDependencies: `odds` holds every value that matters
  const average = useMemo(() => averageWins(globalWinRate, prizes), [odds])
  const averageWhole = toWholeCustomers(average)
  const averageTotal = Math.round(average.reduce((a, b) => a + b, 0))

  // A drawn day only stands for the settings it was drawn with
  const [sampleOdds, setSampleOdds] = useState(odds)
  if (sampleOdds !== odds) {
    setSampleOdds(odds)
    setSample(null)
  }

  const counts = sample ? prizes.map((_, i) => sample.filter((won) => won === i).length) : averageWhole
  const winners = counts.reduce((a, b) => a + b, 0)
  const averageDots = averageWhole.flatMap((n, i) => Array<number | null>(n).fill(i))
  const dots = sample ?? Array.from({ length: PLAYERS }, (_, i) => averageDots[i] ?? null)

  function simulate() {
    setSample(playOneDay(globalWinRate, prizes))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    for (const [i, dot] of [...(grid.current?.children ?? [])].entries()) {
      dot.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], {
        duration: 220,
        delay: i * 9,
        fill: 'backwards',
        easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      })
    }
  }

  return (
    <div className="grid gap-x-10 gap-y-6 rounded-xl border border-border bg-card p-5 sm:p-6 xl:grid-cols-2">
      <div>
        {children}
        {averageTotal < globalWinRate - 1 && prizes.length > 0 && (
          <p className="mt-3 rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning">
            {t.oddsLimited(averageTotal, globalWinRate)}
          </p>
        )}
        {prizes.length > 0 && (
          <div className="mt-6">
            <Button type="button" variant="outline" className="h-11" onClick={simulate}>
              <Dices />
              {sample ? t.oddsAgain : t.oddsSimulate}
            </Button>
            {sample && (
              <Button type="button" variant="ghost" className="h-11 px-3" onClick={() => setSample(null)}>
                {t.oddsBack}
              </Button>
            )}
          </div>
        )}
      </div>

      <div>
        <h3 className="text-lg">{t.oddsTitle}</h3>
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {prizes.length === 0 ? t.oddsEmpty : sample ? t.oddsSample : t.oddsAverage}
        </p>
        <div ref={grid} aria-hidden="true" className="mt-3 grid grid-cols-[repeat(20,1fr)] gap-1">
          {dots.map((won, i) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: customer number i
              key={i}
              className={cn('aspect-square rounded-full', won === null ? 'bg-input/70' : colourOf(won))}
            />
          ))}
        </div>
        <ul className="mt-4 space-y-1.5 text-[15px]">
          {prizes.map((prize, i) => (
            <li key={prize.key} className="flex items-center gap-2.5">
              <span aria-hidden="true" className={cn('size-3 shrink-0 rounded-full', colourOf(i))} />
              <span className="min-w-0 flex-1 truncate">
                {prize.emoji} {prize.name || t.unnamed}
              </span>
              <span className="font-semibold tabular-nums">
                {!sample && counts[i] === 0 && (average[i] ?? 0) > 0 ? t.oddsLessThanOne : counts[i]}
              </span>
            </li>
          ))}
          <li className="flex items-center gap-2.5 text-muted-foreground">
            <span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-input" />
            <span className="flex-1">{t.oddsLosers}</span>
            <span className="font-semibold tabular-nums">{PLAYERS - winners}</span>
          </li>
        </ul>
      </div>
    </div>
  )
}
