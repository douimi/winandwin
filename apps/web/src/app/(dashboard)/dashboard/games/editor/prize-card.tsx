'use client'

import { Button, cn, Input, Label } from '@winandwin/ui'
import { ChevronDown, Trash2 } from 'lucide-react'
import { type ReactNode, useId } from 'react'
import { Pill } from '@/components/app-ui'
import { useApp } from '@/lib/i18n/app-lang-context'
import { PrizeConditions } from './prize-conditions'
import type { PrizeDraft, PrizeProblem } from './prize-model'
import { ACTIVATION_HOURS, VALIDITY_DAYS } from './prize-model'
import { SelectField } from './select-field'
import { EMOJI_CHOICES } from './starter-prizes'
import { EDITOR_TEXT } from './text'

interface PrizeCardProps {
  prize: PrizeDraft
  /** Average number of winners of this prize among 100 customers */
  winsPerHundred: number
  open: boolean
  onToggle: () => void
  onChange: (patch: Partial<PrizeDraft>) => void
  onRemove?: () => void
  problem?: PrizeProblem | null
  dirty?: boolean
  /** Extra controls for a saved prize (reset, confirmations) */
  children?: ReactNode
}

/** A prize is a ticket: the stub sums it up, the body edits it. */
export function PrizeCard({
  prize,
  winsPerHundred,
  open,
  onToggle,
  onChange,
  onRemove,
  problem,
  dirty,
  children,
}: PrizeCardProps) {
  const t = EDITOR_TEXT[useApp().lang]
  const id = useId()
  const soldOut = prize.maxTotal !== null && prize.totalWon >= prize.maxTotal

  return (
    <li className="ticket rounded-xl bg-card [--notch-y:44px]!">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-body`}
        onClick={onToggle}
        className="flex min-h-[88px] w-full items-center gap-4 px-6 py-3 text-left -outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
      >
        <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-secondary text-2xl">
          {prize.emoji}
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn('block truncate font-display text-lg font-bold', !prize.name && 'text-muted-foreground')}>
            {prize.name || t.unnamed}
          </span>
          <span className="block text-sm text-muted-foreground">
            {soldOut ? t.never : t.perHundred(winsPerHundred)}
          </span>
          {(soldOut || prize.totalWon > 0 || dirty) && (
            <span className="mt-1.5 flex flex-wrap gap-1.5">
              {prize.totalWon > 0 && <Pill>{t.won(prize.totalWon, prize.maxTotal)}</Pill>}
              {soldOut && <Pill tone="danger">{t.soldOut}</Pill>}
              {dirty && <Pill tone="warning">{t.unsaved}</Pill>}
            </span>
          )}
        </span>
        <span className="sr-only">{open ? t.fold : t.edit}</span>
        <ChevronDown
          aria-hidden="true"
          className={cn('size-5 shrink-0 text-muted-foreground transition-transform duration-200', open && 'rotate-180')}
        />
      </button>

      {open && (
        <div id={`${id}-body`} className="space-y-5 border-t border-dashed border-input px-6 pb-6 pt-5">
          <div className="grid grid-cols-[76px_1fr] gap-3">
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-emoji`}>{t.emoji}</Label>
              <Input
                id={`${id}-emoji`}
                value={prize.emoji}
                maxLength={10}
                onChange={(e) => onChange({ emoji: e.target.value })}
                className="h-11 text-center text-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-name`}>{t.prizeName}</Label>
              <Input
                id={`${id}-name`}
                value={prize.name}
                maxLength={100}
                placeholder={t.prizeNamePlaceholder}
                aria-invalid={problem === 'name'}
                aria-describedby={problem === 'name' ? `${id}-problem` : undefined}
                onChange={(e) => onChange({ name: e.target.value })}
                className="h-11 text-base sm:text-sm"
              />
            </div>
            <div className="col-span-2 flex flex-wrap gap-1">
              {EMOJI_CHOICES.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  aria-label={t.emojiChoice(emoji)}
                  aria-pressed={prize.emoji === emoji}
                  onClick={() => onChange({ emoji })}
                  className={cn(
                    'flex size-10 items-center justify-center rounded-md text-xl transition-colors hover:bg-secondary',
                    prize.emoji === emoji && 'bg-accent',
                  )}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
          {problem === 'name' && (
            <p id={`${id}-problem`} className="text-sm text-destructive">
              {t.problemName}
            </p>
          )}

          <div>
            <Label htmlFor={`${id}-rate`}>{t.frequency}</Label>
            <input
              id={`${id}-rate`}
              type="range"
              min={1}
              max={100}
              value={prize.winRate}
              aria-valuetext={`${prize.winRate}, ${t.perHundred(winsPerHundred)}`}
              onChange={(e) => onChange({ winRate: Number(e.target.value) })}
              className="mt-1 h-11 w-full accent-primary"
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{t.rare}</span>
              <span className="font-semibold tabular-nums text-foreground">{prize.winRate}</span>
              <span>{t.frequent}</span>
            </div>
          </div>

          <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            <SelectField
              label={t.validity}
              help={t.validityHelp}
              value={prize.couponValidityDays}
              options={VALIDITY_DAYS}
              labelOf={(n) => t.days[n] ?? t.otherDays(n)}
              onChange={(couponValidityDays) => onChange({ couponValidityDays })}
            />
            <SelectField
              label={t.activation}
              value={prize.couponActivationDelayHours}
              options={ACTIVATION_HOURS}
              labelOf={(n) => t.hours[n] ?? t.otherHours(n)}
              onChange={(couponActivationDelayHours) => onChange({ couponActivationDelayHours })}
            />
            <LimitField label={t.maxTotal} value={prize.maxTotal} onChange={(maxTotal) => onChange({ maxTotal })} />
            <LimitField label={t.maxPerDay} value={prize.maxPerDay} onChange={(maxPerDay) => onChange({ maxPerDay })} />
          </div>

          <PrizeConditions prize={prize} onChange={onChange} missing={problem === 'condition'} />

          <div className="flex flex-wrap items-center justify-between gap-2">
            {children}
            {onRemove && (
              <Button
                type="button"
                variant="ghost"
                className="-ml-3 h-11 text-destructive hover:bg-destructive-soft"
                onClick={onRemove}
              >
                <Trash2 />
                {t.removePrize}
              </Button>
            )}
          </div>
        </div>
      )}
    </li>
  )
}

function LimitField({
  label,
  value,
  onChange,
}: { label: string; value: number | null; onChange: (value: number | null) => void }) {
  const t = EDITOR_TEXT[useApp().lang]
  const id = useId()
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={1}
        step={1}
        placeholder={t.unlimited}
        value={value ?? ''}
        aria-describedby={`${id}-help`}
        onChange={(e) => {
          const next = Math.floor(Number(e.target.value))
          onChange(next >= 1 ? next : null)
        }}
        className="h-11 text-base sm:text-sm"
      />
      <p id={`${id}-help`} className="text-[13px] text-muted-foreground">
        {t.limitHelp}
      </p>
    </div>
  )
}
