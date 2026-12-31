'use client'

import { Button } from '@winandwin/ui'
import { type ReactNode, useState } from 'react'
import { useApp } from '@/lib/i18n/app-lang-context'
import { Modal } from '../../../modal'
import { errorText } from '../editor/api-error'
import { EDITOR_TEXT } from '../editor/text'

export interface Confirmation {
  title: string
  body: ReactNode
  confirm: string
  destructive?: boolean
  action: () => Promise<void>
}

export function ConfirmDialog({ ask, onClose }: { ask: Confirmation | null; onClose: () => void }) {
  return (
    <Modal title={ask?.title ?? ''} open={ask !== null} onClose={onClose} className="max-w-md">
      {ask && <ConfirmBody ask={ask} onClose={onClose} />}
    </Modal>
  )
}

function ConfirmBody({ ask, onClose }: { ask: Confirmation; onClose: () => void }) {
  const t = EDITOR_TEXT[useApp().lang]
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)

  async function run() {
    setBusy(true)
    setError(null)
    try {
      await ask.action()
      onClose()
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  return (
    <>
      <div className="space-y-2 text-[15px] text-muted-foreground">{ask.body}</div>
      {error !== null && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {errorText(error, t)}
        </p>
      )}
      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="outline" className="h-11" onClick={onClose} disabled={busy}>
          {t.cancel}
        </Button>
        <Button
          type="button"
          variant={ask.destructive ? 'destructive' : 'ink'}
          className="h-11"
          onClick={run}
          disabled={busy}
        >
          {busy && ask.destructive ? t.removing : ask.confirm}
        </Button>
      </div>
    </>
  )
}
