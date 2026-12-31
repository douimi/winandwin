import { Card } from '@winandwin/ui'
import { getPlayerUrl } from '@/lib/player-url'
import type { SectionProps } from '../model'
import { SelectField, TextField } from '../ui/field'
import { SectionHead } from '../ui/section-head'

const TIMEZONES = [
  'Europe/Paris',
  'Africa/Casablanca',
  'Europe/London',
  'Europe/Berlin',
  'Europe/Madrid',
  'Europe/Rome',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Asia/Tokyo',
  'Asia/Dubai',
]

export function BusinessSection({ draft, errors, set, text, slug }: SectionProps & { slug: string }) {
  const t = text.business
  const timezones = TIMEZONES.includes(draft.timezone) ? TIMEZONES : [draft.timezone, ...TIMEZONES]

  return (
    <section>
      <SectionHead title={text.sections.business}>{t.intro}</SectionHead>
      <Card className="space-y-6 p-5 sm:p-6">
        <TextField
          id="name"
          label={t.name}
          help={t.nameHelp}
          error={errors.name}
          value={draft.name}
          maxLength={100}
          autoComplete="organization"
          onChange={(value) => set('name', value)}
        />
        <div className="grid gap-6 sm:grid-cols-2">
          <SelectField
            id="category"
            label={t.category}
            value={draft.category}
            options={Object.entries(t.categories).map(([value, label]) => ({ value, label }))}
            onChange={(value) => set('category', value)}
          />
          <TextField
            id="phone"
            type="tel"
            label={t.phone}
            error={errors.phone}
            value={draft.phone}
            maxLength={20}
            autoComplete="tel"
            placeholder="+33 1 23 45 67 89"
            onChange={(value) => set('phone', value)}
          />
        </div>
        <SelectField
          id="timezone"
          label={t.timezone}
          value={draft.timezone}
          options={timezones.map((value) => ({ value, label: value.replace(/_/g, ' ').replace('/', ' / ') }))}
          onChange={(value) => set('timezone', value)}
        />
        {slug && (
          <div className="border-t border-border pt-5">
            <p className="text-sm font-medium">{t.link}</p>
            <p className="mt-1.5 break-all text-[15px]">{getPlayerUrl(slug).replace(/^https?:\/\//, '')}</p>
            <p className="mt-1 text-[13px] text-muted-foreground">{t.linkHelp}</p>
          </div>
        )}
      </Card>
    </section>
  )
}
