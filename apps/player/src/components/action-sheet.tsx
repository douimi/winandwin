import { useEffect, useRef, useState } from 'preact/hooks'
import { actionsInOrder, actionUrl, mayNeedProof, type RequiredAction, savePendingAction } from '../lib/actions'
import { fill, useT } from '../lib/i18n'
import type { GameConfig } from '../types'
import { EmailField, isValidEmail } from './email-field'
import { Check, Close } from './icons'

const PREPARE_MS = 1700
const READY_MS = 600

interface Props {
  config: GameConfig
  action: RequiredAction
  slug: string
  /** The customer is just back from the action's page */
  returned: boolean
  /** Actions done so far, now and in past visits */
  done: string[]
  onClose: () => void
  onComplete: (type: string, email?: string) => void
}

export function ActionSheet({ config, action, slug, returned, done, onClose, onComplete }: Props) {
  const t = useT().player
  const { type } = action
  const dialog = useRef<HTMLDialogElement>(null)
  const autoStart = returned || type === 'visit_stamp'
  const [phase, setPhase] = useState<'todo' | 'preparing' | 'ready'>(autoStart ? 'preparing' : 'todo')

  useEffect(() => {
    const el = dialog.current
    // Browsers from before 2022 have no showModal
    if (el?.showModal) el.showModal()
    else el?.setAttribute('open', '')
    // On the sheet itself: a ring around the close button would steal the attention
    el?.focus()
  }, [])

  useEffect(() => {
    if (phase === 'todo') return
    const timer = phase === 'preparing'
      ? setTimeout(() => setPhase('ready'), PREPARE_MS)
      : setTimeout(() => onComplete(type), READY_MS)
    return () => clearTimeout(timer)
  }, [phase])

  const label = (texts: Record<string, string>) => texts[type]
  const title = label(t.cta) ?? action.label

  return (
    <dialog
      ref={dialog}
      class="sheet"
      tabIndex={-1}
      aria-labelledby="sheet-title"
      onClose={onClose}
      onClick={(e) => { if (e.target === dialog.current) onClose() }}
    >
      <div class="sheet-body">
        <button class="sheet-close" type="button" onClick={onClose} aria-label={t.close}><Close /></button>
        {phase === 'todo' ? (
          <>
            <h2 id="sheet-title">{title}</h2>
            <Todo
              config={config}
              action={action}
              slug={slug}
              onPrepare={() => setPhase('preparing')}
              onComplete={(email) => onComplete(type, email)}
            />
            {config.ctaMode === 'replay_with_ctas' && config.requiredActions.length > 1 && (
              <Progress actions={config.requiredActions} current={type} done={done} />
            )}
          </>
        ) : (
          <div class="preparing" role="status">
            <span class={phase === 'ready' ? 'preparing-mark is-ready' : 'preparing-mark'}><Check /></span>
            <h2 id="sheet-title">{phase === 'ready' ? t.ready : t.preparing}</h2>
            <p>{t.thenPlays[config.game.type]}</p>
          </div>
        )}
      </div>
    </dialog>
  )
}

interface TodoProps {
  config: GameConfig
  action: RequiredAction
  slug: string
  /** The action was done elsewhere: short pause, then play */
  onPrepare: () => void
  onComplete: (email?: string) => void
}

/** What to do, and the one button that does it. */
function Todo({ config, action, slug, onPrepare, onComplete }: TodoProps) {
  const t = useT().player
  const { type } = action
  const url = actionUrl(action)
  const thenPlays = t.thenPlays[config.game.type]
  const text = (texts: Record<string, string>) => texts[type]
  const todo = text(t.ctaDo)

  if (type === 'email_collect' || type === 'survey_feedback') return <EmailTodo shopName={config.merchantName} onComplete={onComplete} />

  if (type === 'receipt_photo') {
    return (
      <>
        <Steps steps={[text(t.cta)!, thenPlays]} />
        <label class="button">
          {t.ctaOpen.receipt_photo}
          <input
            class="visually-hidden"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => { if (e.currentTarget.files?.length) onPrepare() }}
          />
        </label>
      </>
    )
  }

  if (type === 'refer_friend') {
    const share = async () => {
      const link = window.location.href
      try {
        if (navigator.share) {
          await navigator.share({
            title: config.merchantName,
            text: fill(t.shareText, { shop: config.merchantName }),
            url: link,
          })
        } else {
          await navigator.clipboard.writeText(link)
        }
        onPrepare()
      } catch { /* closed without sending: the button is still there */ }
    }
    return (
      <>
        <Steps steps={[text(t.cta)!, thenPlays]} />
        <button class="button" type="button" onClick={share}>{t.ctaOpen.refer_friend}</button>
      </>
    )
  }

  const leave = () => {
    savePendingAction(type, slug)
    window.location.href = url!
  }

  return (
    <>
      <Steps steps={[todo ?? action.label, t.comeBack, thenPlays]} />
      {url ? (
        <button class="button" type="button" onClick={leave}>{text(t.ctaOpen)}</button>
      ) : (
        <button class="button" type="button" onClick={onPrepare}>{text(t.ctaConfirm) ?? t.ctaConfirm.default}</button>
      )}
      {mayNeedProof(type) && (
        <p class="note">{type.endsWith('_review') && `${t.reviewHonest} `}{t.proof}</p>
      )}
    </>
  )
}

function Steps({ steps }: { steps: string[] }) {
  return <ol class="steps">{steps.map((step) => <li key={step}>{step}</li>)}</ol>
}

function EmailTodo({ shopName, onComplete }: { shopName: string; onComplete: (email: string) => void }) {
  const t = useT().player
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  function submit(e: Event) {
    e.preventDefault()
    if (isValidEmail(email)) onComplete(email.trim())
    else setError(email.trim() ? t.validEmail : t.emailRequired)
  }

  return (
    <form class="form" onSubmit={submit} noValidate>
      <EmailField value={email} error={error} hint={fill(t.actionEmailHint, { shop: shopName })} onInput={(v) => { setEmail(v); setError('') }} />
      <button class="button" type="submit">{t.submit}</button>
    </form>
  )
}

function Progress({ actions, current, done }: { actions: RequiredAction[]; current: string; done: string[] }) {
  const t = useT().player
  const short: Record<string, string> = t.ctaShort
  return (
    <div class="progress">
      <p>{t.onePlayEach}</p>
      <ul>
        {actionsInOrder(actions).map(({ type, label }) => (
          <li key={type} class={done.includes(type) ? 'is-done' : ''} aria-current={type === current ? 'step' : undefined}>
            {done.includes(type) && <Check />}
            {short[type] ?? label}
          </li>
        ))}
      </ul>
    </div>
  )
}
