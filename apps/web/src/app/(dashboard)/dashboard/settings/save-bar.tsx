'use client'

import { Button, cn } from '@winandwin/ui'
import { Check, Smartphone } from 'lucide-react'
import type { SettingsText } from './text'

export type SaveState = 'idle' | 'saving' | 'saved' | 'error'

/** Appears at the bottom as soon as something changed, and confirms the save. */
export function SaveBar({
  text,
  count,
  state,
  hasErrors,
  onSave,
  onDiscard,
  onPreview,
}: {
  text: SettingsText
  count: number
  state: SaveState
  hasErrors: boolean
  onSave: () => void
  onDiscard: () => void
  /** Given only where there is a preview to open */
  onPreview?: () => void
}) {
  const visible = count > 0 || state === 'saved'
  const message =
    state === 'saved' && count === 0
      ? text.saved
      : state === 'error'
        ? text.saveError
        : hasErrors
          ? text.fixErrors
          : text.pending(count)

  return (
    <div
      className={cn(
        'fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 transition-[transform,visibility] duration-200 ease-out lg:bottom-0 lg:left-64',
        visible ? 'translate-y-0' : 'invisible translate-y-full',
      )}
    >
      <div className="mx-auto max-w-5xl sm:p-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border bg-card px-4 py-3 shadow-lg sm:rounded-xl sm:border">
          <p
            role="status"
            className={cn(
              'flex min-w-0 flex-1 basis-52 items-center gap-2 text-sm font-semibold',
              state === 'saved' && count === 0 && 'text-success',
              (state === 'error' || hasErrors) && 'text-destructive',
            )}
          >
            {state === 'saved' && count === 0 && <Check aria-hidden="true" className="size-4" />}
            {visible && message}
          </p>
          {count > 0 && (
            <div className="flex w-full gap-2 sm:w-auto">
              {onPreview && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-11 lg:hidden"
                  aria-label={text.appearance.openPreview}
                  onClick={onPreview}
                >
                  <Smartphone />
                </Button>
              )}
              <Button type="button" variant="outline" className="h-11 flex-1 sm:h-10" onClick={onDiscard} disabled={state === 'saving'}>
                {text.discard}
              </Button>
              <Button type="button" className="h-11 flex-1 sm:h-10" onClick={onSave} disabled={state === 'saving'}>
                {state === 'saving' ? text.saving : text.save}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
