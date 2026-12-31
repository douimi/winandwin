import { Button, Card } from '@winandwin/ui'
import { Dices } from 'lucide-react'
import type { SectionProps } from '../model'
import { TextField } from '../ui/field'
import { Notice } from '../ui/notice'
import { SectionHead } from '../ui/section-head'

export const DEFAULT_PIN = '0000'

/** Same digit repeated, or a run such as 1234 or 9876. */
function isWeakPin(pin: string): boolean {
  return /^(\d)\1+$/.test(pin) || '01234567890'.includes(pin) || '09876543210'.includes(pin)
}

function suggestPin(): string {
  const [random = 0] = crypto.getRandomValues(new Uint32Array(1))
  const pin = String(random % 10_000).padStart(4, '0')
  return isWeakPin(pin) ? suggestPin() : pin
}

export function PinSection({ draft, errors, set, text, savedPin }: SectionProps & { savedPin: string }) {
  const t = text.pin
  const pin = draft.validationPin
  const complete = /^\d{4,6}$/.test(pin)

  return (
    <section>
      <SectionHead title={text.sections.pin}>{t.intro}</SectionHead>
      <Card className="space-y-5 p-5 sm:p-6">
        {savedPin === DEFAULT_PIN && (
          <Notice tone="warning">
            <p className="font-semibold">{t.isDefault}</p>
            <p>{t.isDefaultHelp}</p>
          </Notice>
        )}
        <div className="flex flex-wrap items-start gap-3">
          <TextField
            id="validationPin"
            label={t.label}
            help={t.help}
            error={errors.validationPin}
            value={pin}
            inputMode="numeric"
            autoComplete="off"
            maxLength={6}
            onChange={(value) => set('validationPin', value.replace(/\D/g, ''))}
            className="w-52"
            inputClassName="h-14 text-center font-display text-2xl font-bold tabular-nums tracking-[0.2em] sm:h-14 sm:text-2xl"
          />
          <Button
            type="button"
            variant={savedPin === DEFAULT_PIN && pin === savedPin ? 'ink' : 'outline'}
            onClick={() => set('validationPin', suggestPin())}
            className="mt-[1.6rem] h-14"
          >
            <Dices />
            {t.suggest}
          </Button>
        </div>
        {complete && pin !== DEFAULT_PIN && isWeakPin(pin) && <Notice tone="warning">{t.isWeak}</Notice>}
        {complete && pin !== savedPin && <Notice>{t.tell}</Notice>}
      </Card>
    </section>
  )
}
