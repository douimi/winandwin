'use client'

import { Button } from '@winandwin/ui'
import { type ReactNode, useState } from 'react'
import { useAdmin } from '../../admin-lang-context'
import { Panel } from '../_ui/panel'
import { SETTINGS_TEXT } from './text'

type General = Record<'site_name' | 'support_email' | 'default_atmosphere', string>

const FIELD =
  'h-11 w-full rounded-lg border border-input bg-card px-3 text-[15px] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40'

export function GeneralForm({
  saved,
  onSave,
}: { saved: General; onSave: (changes: Partial<General>) => Promise<boolean> }) {
  const { txt, lang } = useAdmin()
  const t = SETTINGS_TEXT[lang]
  const [edits, setEdits] = useState<Partial<General>>({})
  const [saving, setSaving] = useState(false)
  const values = { ...saved, ...edits }
  // An emptied field keeps its saved value, as before
  const changes = Object.fromEntries(
    Object.entries(edits).filter(([key, value]) => value && value !== saved[key as keyof General]),
  )
  const badEmail = values.support_email !== '' && !/^\S+@\S+\.\S+$/.test(values.support_email)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (badEmail) return
    setSaving(true)
    if (await onSave(changes)) setEdits({})
    setSaving(false)
  }

  const set = (key: keyof General) => (event: { target: { value: string } }) =>
    setEdits((current) => ({ ...current, [key]: event.target.value }))

  return (
    <Panel title={t.generalTitle}>
      <form onSubmit={handleSubmit}>
        <div className="grid gap-5 px-5 py-5 sm:grid-cols-2">
          <Field id="site-name" label={t.siteName}>
            <input id="site-name" value={values.site_name} onChange={set('site_name')} placeholder="Win & Win" className={FIELD} />
          </Field>
          <Field id="support-email" label={t.supportEmail} error={badEmail ? t.invalidEmail : undefined}>
            <input
              id="support-email"
              type="text"
              inputMode="email"
              value={values.support_email}
              onChange={set('support_email')}
              aria-invalid={badEmail}
              className={FIELD}
            />
          </Field>
          <Field id="atmosphere" label={t.atmosphere} help={t.atmosphereHelp}>
            <select id="atmosphere" value={values.default_atmosphere} onChange={set('default_atmosphere')} className={FIELD}>
              {Object.entries(t.atmospheres).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        {Object.keys(changes).length > 0 && (
          <div className="flex justify-end border-t border-border bg-background px-5 py-3">
            <Button type="submit" className="max-sm:h-11 max-sm:w-full" disabled={saving || badEmail}>
              {saving ? txt.saving : t.saveGeneral}
            </Button>
          </div>
        )}
      </form>
    </Panel>
  )
}

function Field({
  id,
  label,
  help,
  error,
  children,
}: { id: string; label: string; help?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="mt-1.5 text-sm font-semibold text-destructive">
          {error}
        </p>
      ) : (
        help && <p className="mt-1.5 text-sm text-muted-foreground">{help}</p>
      )}
    </div>
  )
}
