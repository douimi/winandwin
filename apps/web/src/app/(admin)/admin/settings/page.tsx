'use client'

import { useCallback, useEffect, useState } from 'react'
import { PageHeader } from '@/components/app-ui'
import { fetchAdminSettings, updateAdminSetting } from '@/lib/admin-api'
import { LoadError } from '@/app/(dashboard)/dashboard/coupons/_ui/list-controls'
import { useToast } from '@/app/(dashboard)/dashboard/coupons/_ui/toast'
import { useAdmin } from '../../admin-lang-context'
import { Panel } from '../_ui/panel'
import { Switch } from '../_ui/switch'
import { GeneralForm } from './general-form'
import { SETTINGS_TEXT } from './text'
import { type TierLimits, TierLimitsForm } from './tier-limits-form'

type Settings = Record<string, unknown>

export default function AdminSettingsPage() {
  const { txt, lang } = useAdmin()
  const t = SETTINGS_TEXT[lang]
  const [settings, setSettings] = useState<Settings | null>(null)
  const [failed, setFailed] = useState(false)
  const { toast, notify } = useToast(lang)

  const load = useCallback(() => {
    setFailed(false)
    fetchAdminSettings().then(
      (rows) => setSettings(Object.fromEntries(rows.map((row) => [row.key, row.value]))),
      () => setFailed(true),
    )
  }, [])

  useEffect(load, [load])

  /** Saves the given settings; the forms keep their input when it fails. */
  async function save(changes: Settings, message: string) {
    try {
      await Promise.all(Object.entries(changes).map(([key, value]) => updateAdminSetting(key, value)))
      setSettings((current) => ({ ...current, ...changes }))
      notify('success', message)
      return true
    } catch {
      notify('error', txt.actionFailed)
      return false
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader title={t.title} description={t.description} />
      {failed ? (
        <LoadError onRetry={load} lang={lang} />
      ) : !settings ? (
        <div aria-hidden="true" className="space-y-6">
          <div className="skeleton h-36 rounded-xl" />
          <div className="skeleton h-96 rounded-xl" />
          <div className="skeleton h-72 rounded-xl" />
        </div>
      ) : (
        <>
          <SignupPanel
            // Open until someone switches it off; older rows hold the text "false"
            enabled={settings.public_signup_enabled !== false && settings.public_signup_enabled !== 'false'}
            onChange={(enabled) => save({ public_signup_enabled: enabled }, t.signupSaved)}
          />
          <TierLimitsForm
            saved={settings.tier_limits as TierLimits | undefined}
            onSave={(limits) => save({ tier_limits: limits }, t.limitsSaved)}
          />
          <GeneralForm
            saved={{
              site_name: String(settings.site_name ?? ''),
              support_email: String(settings.support_email ?? ''),
              default_atmosphere: String(settings.default_atmosphere ?? 'joyful'),
            }}
            onSave={(changes) => save(changes, t.generalSaved)}
          />
        </>
      )}
      {toast}
    </div>
  )
}

function SignupPanel({
  enabled,
  onChange,
}: { enabled: boolean; onChange: (enabled: boolean) => Promise<boolean> }) {
  const { lang } = useAdmin()
  const t = SETTINGS_TEXT[lang]
  // The value being saved, shown at once
  const [next, setNext] = useState<boolean | null>(null)
  const shown = next ?? enabled

  async function handleChange(value: boolean) {
    setNext(value)
    await onChange(value)
    setNext(null)
  }

  return (
    <Panel title={t.signupTitle}>
      <div className="flex items-center justify-between gap-4 px-5 py-4">
        <div>
          <p className="font-semibold">{t.signupLabel}</p>
          <p className="max-w-[60ch] text-[15px] text-muted-foreground">{shown ? t.signupOn : t.signupOff}</p>
        </div>
        <Switch checked={shown} label={t.signupLabel} disabled={next !== null} onChange={handleChange} />
      </div>
    </Panel>
  )
}
