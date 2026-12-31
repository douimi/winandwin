import { cn, Input, Label } from '@winandwin/ui'
import { useId } from 'react'
import { useApp } from '@/lib/i18n/app-lang-context'
import type { Conditions, PrizeDraft } from './prize-model'
import { EDITOR_TEXT } from './text'

export function PrizeConditions({
  prize,
  onChange,
  missing,
}: { prize: PrizeDraft; onChange: (patch: Partial<PrizeDraft>) => void; missing: boolean }) {
  const t = EDITOR_TEXT[useApp().lang]
  const id = useId()
  const on = prize.conditionsEnabled

  return (
    <div className="space-y-3">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={() => onChange({ conditionsEnabled: !on })}
        className="flex min-h-11 w-full items-center justify-between gap-3 text-left text-sm font-medium"
      >
        {t.conditions}
        <span className={cn('inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors', on ? 'bg-foreground' : 'bg-input')}>
          <span className={cn('size-5 rounded-full bg-white transition-transform duration-200', on && 'translate-x-5')} />
        </span>
      </button>

      {on &&
        prize.conditions.map((value, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: three fixed fields
          <div key={i} className="space-y-1.5">
            <Label htmlFor={`${id}-${i}`}>{t.condition(i + 1)}</Label>
            <Input
              id={`${id}-${i}`}
              value={value}
              maxLength={200}
              placeholder={i === 0 ? t.conditionPlaceholder : undefined}
              aria-invalid={i === 0 && missing}
              onChange={(e) =>
                onChange({
                  conditions: prize.conditions.map((c, n) => (n === i ? e.target.value : c)) as Conditions,
                })
              }
              className="h-11 text-base sm:text-sm"
            />
            {i === 0 && missing && <p className="text-sm text-destructive">{t.problemCondition}</p>}
          </div>
        ))}
    </div>
  )
}
