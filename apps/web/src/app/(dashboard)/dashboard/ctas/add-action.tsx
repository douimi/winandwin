'use client'

import { Button } from '@winandwin/ui'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import type { Lang } from '@/lib/i18n/app-text'
import { Modal } from '../settings/ui/modal'
import { Notice } from '../settings/ui/notice'
import { ACTIONS, actionName, type ActionDef } from './catalog'
import { LinkForm } from './link-form'
import type { ActionsText } from './text'

const GROUPS = ['social', 'direct', 'reviews'] as const

/** Pick an action, give its link if it needs one, done. */
export function AddAction({
  taken,
  text,
  lang,
  error,
  onAdd,
  onClose,
}: {
  taken: Set<string>
  text: ActionsText
  lang: Lang
  error: string | null
  onAdd: (type: string, config: Record<string, string>) => Promise<void>
  onClose: () => void
}) {
  const [picked, setPicked] = useState<ActionDef | null>(null)
  const [busy, setBusy] = useState(false)
  const available = ACTIONS.filter((action) => !taken.has(action.type))

  async function confirm(action: ActionDef, config: Record<string, string>) {
    setBusy(true)
    await onAdd(action.type, config)
    setBusy(false)
  }

  const title = picked ? actionName(picked.type, lang) : text.addTitle

  return (
    <Modal title={title} closeLabel={text.close} onClose={onClose}>
      {error && (
        <Notice tone="danger" className="mb-4">
          {error}
        </Notice>
      )}
      {picked ? (
        <PickedAction key={picked.type} action={picked} text={text} busy={busy} onConfirm={confirm} onBack={() => setPicked(null)} />
      ) : (
        <div className="space-y-5">
          {GROUPS.map((group) => {
            const actions = available.filter((action) => action.group === group)
            if (actions.length === 0) return null
            return (
              <section key={group}>
                <h3 className="mb-1 text-base">{text.groups[group]}</h3>
                <ul className="divide-y divide-border">
                  {actions.map((action) => (
                    <li key={action.type}>
                      <button
                        type="button"
                        onClick={() => setPicked(action)}
                        className="group flex w-full items-center gap-3 rounded-lg px-1 py-3 text-left transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <action.Icon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold">{actionName(action.type, lang)}</span>
                          <span className="block text-sm text-muted-foreground">{text.actions[action.type]?.brings}</span>
                        </span>
                        <ChevronRight
                          aria-hidden="true"
                          className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      )}
    </Modal>
  )
}

function PickedAction({
  action,
  text,
  busy,
  onConfirm,
  onBack,
}: {
  action: ActionDef
  text: ActionsText
  busy: boolean
  onConfirm: (action: ActionDef, config: Record<string, string>) => Promise<void>
  onBack: () => void
}) {
  const { link } = action
  const copy = text.actions[action.type]
  return (
    <div className="space-y-4">
      <p className="text-[15px]">{action.group === 'reviews' ? text.invitationDoes : copy?.does}</p>
      {copy?.limit && <Notice>{copy.limit}</Notice>}
      {action.group === 'reviews' && <Notice>{text.reviewNote}</Notice>}
      {link ? (
        <LinkForm
          action={{ ...action, link }}
          initial=""
          text={text}
          submitLabel={text.addConfirm}
          busyLabel={text.adding}
          autoFocus
          onSubmit={(value) => onConfirm(action, { [link.configKey]: value, ...(action.group === 'reviews' && { moment: 'after' }) })}
        />
      ) : (
        <Button type="button" variant="ink" className="h-11 sm:h-10" disabled={busy} onClick={() => onConfirm(action, {})}>
          {busy ? text.adding : text.addConfirm}
        </Button>
      )}
      <Button type="button" variant="ghost" className="-ml-3 h-11 sm:h-10" onClick={onBack}>
        <ArrowLeft />
        {text.addBack}
      </Button>
    </div>
  )
}
