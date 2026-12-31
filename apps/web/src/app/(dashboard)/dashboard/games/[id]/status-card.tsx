'use client'

import { Button, Card } from '@winandwin/ui'
import { Play } from 'lucide-react'
import { useState } from 'react'
import { Segmented } from '@/components/app-ui'
import { useApp } from '@/lib/i18n/app-lang-context'
import { errorText } from '../editor/api-error'
import { EDITOR_TEXT } from '../editor/text'

const STATUSES = ['draft', 'active', 'paused', 'ended']

/** Applied at once: a game goes live or stops the moment it is asked to. */
export function StatusCard({ status, onChange }: { status: string; onChange: (status: string) => Promise<void> }) {
  const t = EDITOR_TEXT[useApp().lang]
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)

  async function change(next: string) {
    if (next === status || busy) return
    setBusy(true)
    setError(null)
    try {
      await onChange(next)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h2 className="text-lg">{t.statusTitle}</h2>
          <p aria-live="polite" className="text-[15px] text-muted-foreground">
            {t.statusHelp[status]}
          </p>
        </div>
        <div className="shrink-0 max-sm:-mx-2" aria-busy={busy}>
          <Segmented
            label={t.statusTitle}
            value={status}
            onChange={change}
            options={STATUSES.map((value) => ({ value, label: t.statusLabels[value] ?? value }))}
          />
        </div>
      </div>
      {status !== 'active' && (
        <Button type="button" className="mt-4 h-11 w-full sm:w-auto" disabled={busy} onClick={() => change('active')}>
          <Play />
          {busy ? t.goingLive : t.goLive}
        </Button>
      )}
      {error !== null && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {errorText(error, t)}
        </p>
      )}
    </Card>
  )
}
