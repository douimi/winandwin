'use client'

import { Button } from '@winandwin/ui'
import { TIER_LIMITS } from '@winandwin/shared/constants'
import { Plus, Smartphone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { EmptyState, PageHeader } from '@/components/app-ui'
import { fetchMerchant, type CtaItem } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantId, useMerchantTier } from '@/lib/merchant-context'
import { toDraft, type Draft } from '../settings/model'
import { buildLook } from '../settings/player-preview/look'
import { useMainGame } from '../settings/player-preview/use-main-game'
import { Modal } from '../settings/ui/modal'
import { Notice } from '../settings/ui/notice'
import { ActionRow } from './action-row'
import { AddAction } from './add-action'
import { ACTIONS, actionName, findAction } from './catalog'
import { CustomerPreview } from './customer-preview'
import { hasTies, isInvitation } from './sequence'
import { SortableList } from './sortable-list'
import { ACTIONS_TEXT } from './text'
import { useActions } from './use-actions'

type Dialog = { kind: 'add' } | { kind: 'preview' } | { kind: 'remove'; cta: CtaItem } | { kind: 'last'; cta: CtaItem }

export default function ActionsPage() {
  const { lang } = useApp()
  const text = ACTIONS_TEXT[lang]
  const merchantId = useMerchantId()
  const actions = useActions(merchantId)
  const { active, invitations, inactive, busy } = actions
  const merchant = useMerchantDraft(merchantId)
  const game = useMainGame(merchantId)
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const [addError, setAddError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ message: string; ok: boolean } | null>(null)

  const total = active.length + invitations.length + inactive.length
  const maxActions = useActionLimit()
  const canAdd = total < maxActions && total < ACTIONS.length

  useEffect(() => {
    if (!feedback?.ok) return
    const timer = setTimeout(() => setFeedback(null), 3000)
    return () => clearTimeout(timer)
  }, [feedback])

  async function report(result: Promise<boolean>, message: string): Promise<boolean> {
    const ok = await result
    setFeedback({ message: ok ? message : text.actionError, ok })
    return ok
  }

  async function add(type: string, config: Record<string, string>) {
    setAddError(null)
    const refused = await actions.add(type, config)
    if (refused) return setAddError(refused === 'limit' ? text.limitUnknown : text.actionError)
    setDialog(null)
    setFeedback({ message: text.added(actionName(type, lang)), ok: true })
  }

  function openAdd() {
    setAddError(null)
    setDialog({ kind: 'add' })
  }

  const isLast = (cta: CtaItem) => cta.enabled && active.length + invitations.length === 1
  const toggle = (cta: CtaItem) => {
    const name = actionName(cta.type, lang)
    report(actions.toggle(cta), cta.enabled ? text.turnedOff(name) : text.turnedOn(name))
  }

  const rowProps = (cta: CtaItem) => {
    return {
      cta,
      text,
      lang,
      busy,
      onToggle: () => (isLast(cta) ? setDialog({ kind: 'last', cta }) : toggle(cta)),
      onRemove: () => setDialog({ kind: 'remove', cta }),
      onSaveLink: (value: string) => {
        const key = findAction(cta.type).link?.configKey ?? ''
        return report(actions.saveConfig(cta, { ...cta.config, [key]: value }), text.linkSaved)
      },
      onAskAfter:
        cta.enabled && findAction(cta.type).group === 'reviews' && !isInvitation(cta)
          ? () => report(actions.askAfter(cta), text.movedAfter(actionName(cta.type, lang)))
          : undefined,
    }
  }

  const addButton = (
    <Button type="button" className="h-11 sm:h-10" onClick={openAdd}>
      <Plus />
      {text.add}
    </Button>
  )
  const preview = merchant && (
    <CustomerPreview look={buildLook(merchant, game)} actions={active} text={text} />
  )

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title={text.title}
        description={text.description}
        actions={
          total > 0 && (
            <>
              {canAdd && addButton}
              {active.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 sm:h-10 lg:hidden"
                  onClick={() => setDialog({ kind: 'preview' })}
                >
                  <Smartphone />
                  {text.openPreview}
                </Button>
              )}
            </>
          )
        }
      />

      {!merchantId ? (
        <EmptyState title={text.noMerchant} />
      ) : actions.failed ? (
        <EmptyState title={text.loadError} action={<Button onClick={actions.load}>{text.retry}</Button>} />
      ) : actions.loading ? (
        <ActionsSkeleton />
      ) : total === 0 ? (
        <EmptyState title={text.emptyTitle} action={addButton}>
          {text.emptyBody}
        </EmptyState>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0 space-y-8">
            {active.length === 0 && invitations.length === 0 && <Notice tone="danger">{text.noneActive}</Notice>}
            {active.length === 0 && invitations.length > 0 && <Notice>{text.onlyInvitations}</Notice>}
            {active.length > 0 && (
              <section>
                <h2 className="text-xl">{text.sequence}</h2>
                <p className="mb-4 mt-1 text-sm text-muted-foreground">
                  {text.sequenceHelp}{' '}
                  <a href="/dashboard/settings#rules" className="font-semibold text-foreground underline underline-offset-4">
                    {text.rulesLink}
                  </a>
                </p>
                {hasTies(active) && (
                  <Notice tone="warning" className="mb-4">
                    <p>{text.orderUnset}</p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-2 text-foreground"
                      disabled={busy}
                      onClick={() => report(actions.reorder(active), text.orderSaved)}
                    >
                      {text.orderKeep}
                    </Button>
                  </Notice>
                )}
                <SortableList
                  items={active}
                  label={(cta, i) => text.position(actionName(cta.type, lang), i + 1, active.length)}
                  onReorder={(next) => report(actions.reorder(next), text.orderSaved)}
                >
                  {(cta, order) => <ActionRow {...rowProps(cta)} order={order} />}
                </SortableList>
              </section>
            )}
            {invitations.length > 0 && (
              <section>
                <h2 className="text-xl">{text.afterGame}</h2>
                <p className="mb-4 mt-1 text-sm text-muted-foreground">{text.afterGameHelp}</p>
                <ul className="space-y-3">
                  {invitations.map((cta) => (
                    <li key={cta.id}>
                      <ActionRow {...rowProps(cta)} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {inactive.length > 0 && (
              <section>
                <h2 className="mb-3 text-xl">{text.inactive}</h2>
                <ul className="space-y-3">
                  {inactive.map((cta) => (
                    <li key={cta.id}>
                      <ActionRow {...rowProps(cta)} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {!canAdd && (
              <p className="text-sm text-muted-foreground">
                {total >= ACTIONS.length ? (
                  text.allAdded
                ) : (
                  <>
                    {text.limitReached(maxActions)}{' '}
                    <a href="/dashboard/upgrade" className="font-semibold text-primary underline-offset-4 hover:underline">
                      {text.seePlans}
                    </a>
                  </>
                )}
              </p>
            )}
          </div>
          {active.length > 0 && (
            <aside className="sticky top-20 hidden w-[18rem] lg:block">
              <h2 className="mb-4 text-center text-xl">{text.preview}</h2>
              {preview}
            </aside>
          )}
        </div>
      )}

      <Feedback feedback={feedback} />

      {dialog?.kind === 'add' && (
        <AddAction
          taken={new Set([...active, ...invitations, ...inactive].map((cta) => cta.type))}
          text={text}
          lang={lang}
          error={addError}
          onAdd={add}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === 'preview' && (
        <Modal title={text.preview} closeLabel={text.close} onClose={() => setDialog(null)}>
          {preview}
        </Modal>
      )}
      {dialog?.kind === 'last' && (
        <Modal title={text.lastTitle} closeLabel={text.close} onClose={() => setDialog(null)}>
          <p className="text-[15px] text-muted-foreground">{text.lastBody}</p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
            <Button type="button" variant="ink" className="h-11" onClick={() => setDialog(null)}>
              {text.lastKeep}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11"
              onClick={() => {
                setDialog(null)
                toggle(dialog.cta)
              }}
            >
              {text.lastConfirm}
            </Button>
          </div>
        </Modal>
      )}
      {dialog?.kind === 'remove' && (
        <Modal
          title={text.removeTitle(actionName(dialog.cta.type, lang))}
          closeLabel={text.close}
          onClose={() => setDialog(null)}
        >
          <p className="text-[15px] text-muted-foreground">{text.removeBody}</p>
          {isLast(dialog.cta) && (
            <Notice tone="warning" className="mt-4">
              {text.lastBody}
            </Notice>
          )}
          <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
            <Button
              type="button"
              variant="destructive"
              className="h-11"
              onClick={() => {
                setDialog(null)
                report(actions.remove(dialog.cta), text.removed(actionName(dialog.cta.type, lang)))
              }}
            >
              {text.removeConfirm}
            </Button>
            <Button type="button" variant="outline" className="h-11" onClick={() => setDialog(null)}>
              {text.cancel}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function useActionLimit(): number {
  const tier = useMerchantTier() as keyof typeof TIER_LIMITS
  return TIER_LIMITS[tier]?.maxCtas ?? TIER_LIMITS.free.maxCtas
}

/** Only for the preview: the page works without it. */
function useMerchantDraft(merchantId: string): Draft | null {
  const [draft, setDraft] = useState<Draft | null>(null)
  useEffect(() => {
    if (!merchantId) return
    fetchMerchant(merchantId)
      .then((merchant) => setDraft(toDraft(merchant)))
      .catch(() => {})
  }, [merchantId])
  return draft
}

function Feedback({ feedback }: { feedback: { message: string; ok: boolean } | null }) {
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 flex justify-center lg:bottom-6 lg:left-64">
      {feedback && (
        <p
          className={`rounded-lg px-4 py-3 text-sm font-semibold shadow-lg ${
            feedback.ok ? 'bg-foreground text-background' : 'bg-destructive text-destructive-foreground'
          }`}
        >
          {feedback.message}
        </p>
      )}
    </div>
  )
}

function ActionsSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="space-y-3">
        <div className="skeleton mb-5 h-7 w-64" />
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="skeleton h-32 rounded-xl" />
        ))}
      </div>
      <div className="skeleton hidden h-[34rem] rounded-2xl lg:block" />
    </div>
  )
}
