'use client'

import { Button } from '@winandwin/ui'
import { ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { TextField } from '../settings/ui/field'
import { checkLink, type ActionDef } from './catalog'
import type { ActionsText } from './text'

/** The link or account of an action: cleaned, checked, and testable before it is saved. */
export function LinkForm({
  action,
  initial,
  text,
  submitLabel,
  busyLabel,
  autoFocus,
  onSubmit,
  onCancel,
}: {
  action: ActionDef & { link: NonNullable<ActionDef['link']> }
  initial: string
  text: ActionsText
  submitLabel: string
  busyLabel: string
  autoFocus?: boolean
  onSubmit: (value: string) => Promise<void>
  onCancel?: () => void
}) {
  const [input, setInput] = useState(initial)
  const [showError, setShowError] = useState(false)
  const [busy, setBusy] = useState(false)
  const check = checkLink(action.link, input)
  const copy = text.links[action.type]

  return (
    <form
      noValidate
      className="space-y-3"
      onSubmit={async (event) => {
        event.preventDefault()
        if (!check.ok) return setShowError(true)
        setBusy(true)
        await onSubmit(check.value)
        setBusy(false)
      }}
    >
      <TextField
        id={`link-${action.type}`}
        label={copy?.label}
        help={copy?.help}
        error={!check.ok && showError ? text.linkErrors[check.reason] : undefined}
        value={input}
        onChange={setInput}
        onBlur={() => input.trim() && setShowError(true)}
        placeholder={action.link.placeholder}
        inputMode={action.link.kind === 'url' ? 'url' : 'text'}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        autoFocus={autoFocus}
      />
      {check.ok && (
        <p className="break-all text-[13px] text-muted-foreground">
          {text.opens} {check.url.replace(/^https?:\/\//, '')}
        </p>
      )}
      {check.ok && check.unusualSite && <p className="text-[13px] font-medium text-warning">{text.unusualSite}</p>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="ink" className="h-11 sm:h-10" disabled={busy}>
          {busy ? busyLabel : submitLabel}
        </Button>
        {check.ok && (
          <Button asChild variant="outline" className="h-11 sm:h-10">
            <a href={check.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink />
              {text.test}
            </a>
          </Button>
        )}
        {onCancel && (
          <Button type="button" variant="ghost" className="h-11 sm:h-10" onClick={onCancel}>
            {text.cancel}
          </Button>
        )}
      </div>
    </form>
  )
}
