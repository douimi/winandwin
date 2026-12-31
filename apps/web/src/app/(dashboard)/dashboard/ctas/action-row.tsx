'use client'

import { Button, cn } from '@winandwin/ui'
import { ArrowDown, ArrowUp, ExternalLink, GripVertical, Trash2 } from 'lucide-react'
import { useState, type DragEvent } from 'react'
import { Pill } from '@/components/app-ui'
import type { CtaItem } from '@/lib/api'
import type { Lang } from '@/lib/i18n/app-text'
import { Notice } from '../settings/ui/notice'
import { Switch } from '../settings/ui/switch'
import { actionName, findAction, savedLink } from './catalog'
import { LinkForm } from './link-form'
import { isInvitation } from './sequence'
import type { ActionsText } from './text'

interface Props {
  cta: CtaItem
  text: ActionsText
  lang: Lang
  busy: boolean
  onToggle: () => void
  onRemove: () => void
  onSaveLink: (value: string) => Promise<boolean>
  /** Only for reviews still asked before the game */
  onAskAfter?: () => void
  /** Only for active actions: where this one stands and how to move it */
  order?: {
    index: number
    count: number
    onMove: (to: number) => void
    dragging: boolean
    onDragStart: (event: DragEvent) => void
    onDragEnd: () => void
  }
}

export function ActionRow({ cta, text, lang, busy, onToggle, onRemove, onSaveLink, onAskAfter, order }: Props) {
  const action = findAction(cta.type)
  const { Icon, link } = action
  const name = actionName(cta.type, lang)
  const copy = text.actions[cta.type]
  const saved = savedLink(cta.type, cta.config)
  const missing = link !== undefined && saved === null
  const invitation = isInvitation(cta)
  const [editing, setEditing] = useState(false)

  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-card p-4 transition-opacity',
        order?.dragging && 'opacity-40',
      )}
    >
      <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
        {order && (
          <span
            draggable
            title={text.drag}
            aria-hidden="true"
            onDragStart={order.onDragStart}
            onDragEnd={order.onDragEnd}
            className="-ml-2 hidden h-11 cursor-grab items-center text-muted-foreground active:cursor-grabbing sm:flex"
          >
            <GripVertical className="size-5" />
          </span>
        )}
        <span
          aria-hidden="true"
          className={cn(
            'relative flex size-11 shrink-0 items-center justify-center rounded-lg',
            order ? 'bg-foreground text-background' : 'bg-secondary text-muted-foreground',
          )}
        >
          <Icon className="size-5" />
          {order && (
            <span className="absolute -bottom-1.5 -right-1.5 flex size-5 items-center justify-center rounded-md bg-amber font-display text-xs font-bold text-foreground ring-2 ring-card">
              {order.index + 1}
            </span>
          )}
        </span>
        <div className="min-w-0 flex-1 basis-40">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="text-[17px] leading-6">{name}</h3>
            {missing && <Pill tone="warning">{text.missingLink}</Pill>}
          </div>
          <p className="text-sm text-muted-foreground">{invitation ? text.invitationDoes : copy?.does}</p>
        </div>
          <div className="order-last flex w-full items-center justify-end sm:order-none sm:w-auto sm:pt-1">
            {order && order.count > 1 && (
              <>
                <IconButton
                  label={text.moveUp(name)}
                  disabled={busy || order.index === 0}
                  onClick={() => order.onMove(order.index - 1)}
                >
                  <ArrowUp />
                </IconButton>
                <IconButton
                  label={text.moveDown(name)}
                  disabled={busy || order.index === order.count - 1}
                  onClick={() => order.onMove(order.index + 1)}
                >
                  <ArrowDown />
                </IconButton>
              </>
            )}
            <IconButton label={text.remove(name)} disabled={busy} onClick={onRemove}>
              <Trash2 />
            </IconButton>
          </div>
        <Switch label={text.toggle(name)} checked={cta.enabled} disabled={busy} onChange={onToggle} />
      </div>

      <div className={cn('space-y-2', order ? 'sm:pl-20' : 'sm:pl-14')}>
        {copy?.limit && <p className="text-[13px] text-muted-foreground">{copy.limit}</p>}
        {onAskAfter && (
          <Notice tone="warning" className="mt-3">
            <p>{text.reviewRisk}</p>
            <Button type="button" variant="ink" size="sm" className="mt-3 h-11 sm:h-9" disabled={busy} onClick={onAskAfter}>
              {text.askAfter}
            </Button>
          </Notice>
        )}
        {link && (missing || editing) ? (
          <div className="mt-3 rounded-lg bg-secondary/60 p-4">
            {missing && !editing && <p className="mb-3 text-sm">{invitation ? text.missingInvitationHelp : text.missingLinkHelp}</p>}
            <LinkForm
              action={{ ...action, link }}
              initial={String(cta.config[link.configKey] ?? '')}
              text={text}
              submitLabel={text.save}
              busyLabel={text.saving}
              onSubmit={async (value) => {
                if (await onSaveLink(value)) setEditing(false)
              }}
              onCancel={editing ? () => setEditing(false) : undefined}
            />
          </div>
        ) : null}

          {saved && !editing && (
            <div className="flex min-w-0 items-center gap-1">
              <a
                href={saved.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${text.test} : ${saved.url}`}
                className="-ml-2 inline-flex min-h-11 min-w-0 items-center gap-1.5 rounded-lg px-2 text-sm font-medium underline-offset-4 hover:underline sm:min-h-9"
              >
                <span className="truncate">{saved.url.replace(/^https?:\/\/(www\.)?/, '')}</span>
                <ExternalLink aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              </a>
              <Button type="button" variant="ghost" size="sm" className="h-11 sm:h-9" onClick={() => setEditing(true)}>
                {text.edit}
              </Button>
            </div>
          )}
      </div>
    </div>
  )
}

function IconButton({ label, ...props }: { label: string } & React.ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      className="size-11 text-muted-foreground hover:text-foreground sm:size-9"
      {...props}
    />
  )
}
