import type { ComponentChildren } from 'preact'
import type { Session, SessionError } from '../hooks/use-session'
import { SLUG } from '../hooks/use-session'
import { useT } from '../lib/i18n'
import { Page } from './page'

/** A plain message, with a way out when there is one. */
export function NoticeScreen({ title, text, children }: { title: string; text: string; children?: ComponentChildren }) {
  return (
    <Page class="is-centered">
      <h1>{title}</h1>
      <p class="lead">{text}</p>
      {children}
    </Page>
  )
}

const reload = () => window.location.reload()

export function ErrorScreen({ error, onRetrySpin }: { error: SessionError; onRetrySpin: Session['retrySpin'] }) {
  const t = useT()
  const kind = error.kind === 'monthlyLimit' || error.kind === 'disabled' ? 'unknown' : error.kind
  const { title, text } = t.player.errors[kind]
  // Only a broken request is worth sending again
  const canRetrySpin = error.duringSpin && ['network', 'timeout', 'unknown'].includes(kind)

  return (
    <NoticeScreen title={title} text={text}>
      {error.hasMainGame ? (
        <a class="button" href={`/${SLUG}`}>{t.player.mainGame}</a>
      ) : (
        <button class="button" type="button" onClick={canRetrySpin ? onRetrySpin : reload}>
          {kind === 'played' ? t.player.seeNextGame : t.common.tryAgain}
        </button>
      )}
    </NoticeScreen>
  )
}
