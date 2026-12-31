'use client'

import { Card, cn } from '@winandwin/ui'
import { useEffect, useState } from 'react'
import { fetchCtas } from '@/lib/api'
import type { Lang } from '@/lib/i18n/app-text'
import { actionName } from '../../ctas/catalog'
import { splitActions } from '../../ctas/sequence'
import { NUMBER_LIMITS, readNumber, type SectionProps } from '../model'
import { TextField } from '../ui/field'
import { Notice } from '../ui/notice'
import { ProHint } from '../ui/pro-hint'
import { SectionHead } from '../ui/section-head'

const MODES = ['one_and_done', 'replay_with_ctas'] as const

interface Props extends SectionProps {
  merchantId: string
  lang: Lang
  replayAllowed: boolean
}

export function RulesSection({ draft, errors, set, text, merchantId, lang, replayAllowed }: Props) {
  const t = text.rules
  const [actions, setActions] = useState<string[] | null>(null)
  const [canPlay, setCanPlay] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetchCtas(merchantId)
      .then((list) => {
        if (cancelled) return
        setActions(splitActions(list).active.map((cta) => cta.type))
        setCanPlay(list.some((cta) => cta.enabled))
      })
      .catch(() => {
        // The summary simply leaves out the sentence about actions
      })
    return () => {
      cancelled = true
    }
  }, [merchantId])

  const number = (key: keyof typeof NUMBER_LIMITS, label: string, unit: string) => (
    <TextField
      id={key}
      type="number"
      label={label}
      help={unit}
      error={errors[key]}
      min={NUMBER_LIMITS[key][0]}
      max={NUMBER_LIMITS[key][1]}
      inputMode="numeric"
      value={draft[key]}
      onChange={(value) => set(key, value)}
      inputClassName="font-semibold tabular-nums"
    />
  )

  return (
    <section>
      <SectionHead title={text.sections.rules}>{t.intro}</SectionHead>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <Card className="space-y-7 p-5 sm:p-6">
          <fieldset disabled={!replayAllowed}>
            <legend className="mb-2 text-sm font-medium">{t.mode}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {MODES.map((mode) => (
                <label
                  key={mode}
                  className={cn(
                    'flex gap-3 rounded-xl border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                    draft.ctaMode === mode ? 'border-foreground bg-secondary/60' : 'border-input',
                    replayAllowed ? 'cursor-pointer hover:border-foreground/60' : 'opacity-60',
                  )}
                >
                  <input
                    type="radio"
                    name="ctaMode"
                    checked={draft.ctaMode === mode}
                    onChange={() => set('ctaMode', mode)}
                    className="mt-1 size-4 shrink-0 accent-foreground"
                  />
                  <span>
                    <span className="block font-semibold">{t.modes[mode].name}</span>
                    <span className="mt-0.5 block text-sm text-muted-foreground">{t.modes[mode].help}</span>
                  </span>
                </label>
              ))}
            </div>
            {!replayAllowed && (
              <div className="mt-3">
                <ProHint text={text.proOnly} link={text.seePlans} />
              </div>
            )}
          </fieldset>
          <div className="grid gap-5 sm:grid-cols-3 sm:items-start">
            {number('cooldownHours', t.cooldown, t.cooldownUnit)}
            {number('maxWinsPerPeriod', t.wins, t.winsUnit)}
            {number('winPeriodDays', t.period, t.periodUnit)}
          </div>
        </Card>
        <RulesInWords draft={draft} text={text} lang={lang} actions={actions} canPlay={canPlay} />
      </div>
    </section>
  )
}

/**
 * The rules as a customer lives them. Mirrors services/api/src/routes/play.ts:
 * the wait runs per game, and an action already done is not asked again.
 */
function RulesInWords({
  draft,
  text,
  lang,
  actions,
  canPlay,
}: Pick<Props, 'draft' | 'text' | 'lang'> & { actions: string[] | null; canPlay: boolean }) {
  const t = text.rules
  const hours = readNumber(draft, 'cooldownHours')
  const wins = readNumber(draft, 'maxWinsPerPeriod')
  const days = readNumber(draft, 'winPeriodDays')
  const replay = draft.ctaMode === 'replay_with_ctas'

  if (hours === null || wins === null || days === null) {
    return <Card className="p-5 text-sm text-muted-foreground sm:p-6">{t.invalid}</Card>
  }

  const wait = t.duration(hours)
  const main = replay ? t.replay(wait) : hours === 1 ? t.everyHour : t.oneAndDone(wait)

  return (
    <Card className="p-5 sm:p-6">
      <h3 className="text-lg">{t.inWords}</h3>
      <div aria-live="polite" className="mt-3 space-y-2 text-[15px]">
        <p className="text-lg font-semibold leading-snug">{main}</p>
        <p>{t.winLimit(wins, days)}</p>
        {actions !== null && actions.length > 0 && <p>{t.total}</p>}
      </div>
      {!canPlay && (
        <Notice tone="danger" className="mt-4">
          {t.noAction}
        </Notice>
      )}
      {actions !== null && actions.length > 0 && (
        <Example text={text} hours={hours} replay={replay} actions={actions.map((type) => actionName(type, lang))} />
      )}
      <a
        href="/dashboard/ctas"
        className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline sm:min-h-0"
      >
        {t.manageActions}
      </a>
    </Card>
  )
}

/** One customer followed over their first plays, with the shop's own actions. */
function Example({
  text,
  hours,
  replay,
  actions,
}: Pick<Props, 'text'> & { hours: number; replay: boolean; actions: string[] }) {
  const t = text.rules
  const [first = '', second, third] = actions
  const steps = [{ when: t.first, what: t.stepLose(first) }]
  if (second && replay) {
    steps.push({ when: t.right, what: t.stepWin(second) })
    if (third) steps.push({ when: t.later(t.duration(hours)), what: t.stepAgain(third) })
  } else if (second) {
    steps.push({ when: t.later(t.duration(hours)), what: t.stepAgain(second) })
    if (third) steps.push({ when: t.later(t.duration(hours * 2)), what: t.stepAgain(third) })
  }
  if (actions.length <= 3) steps.push({ when: '', what: hours === 1 ? t.stepEndHourly : t.stepEnd(t.duration(hours)) })

  return (
    <div className="mt-5 border-t border-border pt-4">
      <p className="text-sm font-semibold">{t.example}</p>
      <ol className="mt-3">
        {steps.map((step, i) => (
          <li key={step.what} className="relative flex gap-3 pb-4 text-sm last:pb-0">
            {i < steps.length - 1 && <span aria-hidden="true" className="absolute left-[5px] top-3 h-full w-0.5 bg-border" />}
            <span
              aria-hidden="true"
              className={cn('relative mt-1 size-3 shrink-0 rounded-[3px]', step.when ? 'bg-azure' : 'bg-input')}
            />
            <span>
              {step.when && <span className="block font-semibold">{step.when}</span>}
              <span className="text-muted-foreground">{step.what}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
