'use client'

import { Button, cn } from '@winandwin/ui'
import { Check } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useApp } from '@/lib/i18n/app-lang-context'
import { errorText, isPlanLimit } from '../editor/api-error'
import { EDITOR_TEXT } from '../editor/text'

/** Slides in as soon as something changed; one button saves the whole game. */
export function SaveBar({
  dirty,
  saving,
  canSave,
  onSave,
  onDiscard,
}: {
  dirty: boolean
  saving: boolean
  canSave: () => boolean
  onSave: () => Promise<void>
  onDiscard: () => void
}) {
  const t = EDITOR_TEXT[useApp().lang]
  const [error, setError] = useState<unknown>(null)
  const [justSaved, setJustSaved] = useState(false)

  useEffect(() => {
    if (!justSaved) return
    const timer = setTimeout(() => setJustSaved(false), 2500)
    return () => clearTimeout(timer)
  }, [justSaved])

  async function save() {
    if (!canSave()) return
    setError(null)
    try {
      await onSave()
      setJustSaved(true)
    } catch (err) {
      setError(err)
    }
  }

  const visible = dirty || justSaved
  return (
    <div
      inert={!visible}
      className={cn(
        'fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-20 mx-auto max-w-xl rounded-xl bg-foreground p-2 pl-4 text-background shadow-lg transition-[transform,opacity] duration-200 ease-out lg:bottom-6 lg:left-64',
        !visible && 'translate-y-4 opacity-0',
      )}
    >
      {error !== null && dirty && (
        <p role="alert" className="py-2 pr-2 text-sm font-medium">
          {errorText(error, t)}{' '}
          {isPlanLimit(error) && (
            <Link href="/dashboard/upgrade" className="underline underline-offset-4">
              {t.seePlans}
            </Link>
          )}
        </p>
      )}
      <div className="flex min-h-11 items-center gap-1">
        <p role="status" className="flex flex-1 items-center gap-2 text-sm font-semibold leading-tight">
          {!dirty && justSaved && <Check aria-hidden="true" className="size-4" />}
          {dirty ? t.unsavedBar : justSaved ? t.saved : ''}
        </p>
        {dirty && (
          <>
            <Button
              type="button"
              variant="ghost"
              className="h-11 px-3 hover:bg-white/10"
              aria-label={t.discard}
              disabled={saving}
              onClick={() => {
                setError(null)
                onDiscard()
              }}
            >
              {t.cancel}
            </Button>
            <Button type="button" className="h-11" disabled={saving} onClick={save}>
              {saving ? t.saving : t.save}
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
