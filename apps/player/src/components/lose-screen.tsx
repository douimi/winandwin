import { useState } from 'preact/hooks'
import type { AtmosphereTheme } from '../lib/atmospheres'
import { fill, useT } from '../lib/i18n'
import type { RequiredAction } from '../lib/actions'
import type { GameConfig } from '../types'
import { Invitations } from './invitations'
import { NextGame } from './next-game'
import { Page } from './page'
import { PrizeList } from './prize-list'

interface Props {
  config: GameConfig
  theme: AtmosphereTheme
  nextAction: RequiredAction | null
  /** Another action gives another game right now */
  canReplay: boolean
  onReplay: () => void
}

export function LoseScreen({ config, theme, nextAction, canReplay, onReplay }: Props) {
  const t = useT().player
  const [nextAt] = useState(() => Date.now() + (config.cooldownHours ?? 24) * 3600 * 1000)
  const short: Record<string, string> = t.ctaShort

  return (
    <Page class="is-centered">
      <EmptyBox theme={theme} />
      <h1>{t.loseTitle}</h1>
      <p class="lead">{fill(t.loseMessage, { shop: config.merchantName })}</p>
      {canReplay && nextAction ? (
        <>
          <button class="button" type="button" onClick={onReplay}>{t.playAgain}</button>
          <p class="note">{fill(t.playAgainHint, { action: short[nextAction.type] ?? nextAction.label })}</p>
        </>
      ) : (
        <NextGame at={nextAt} />
      )}
      <PrizeList prizes={config.game.prizes} title={t.stillToWin} />
      <Invitations config={config} />
    </Page>
  )
}

/** An open present with nothing inside but its ribbon. */
function EmptyBox({ theme }: { theme: AtmosphereTheme }) {
  return (
    <svg class="empty-box" viewBox="0 0 170 110" aria-hidden="true">
      <path d="M36 50h72v48a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6Z" fill={theme.buttonBg} />
      <path d="M36 50h72v12H36Z" fill="#000" opacity=".28" />
      <path d="M65 50h14v54H65Z" fill={theme.buttonText} opacity=".9" />
      <g class="empty-box-lid">
        <g transform="rotate(66 122 66)">
          <rect x="80" y="58" width="84" height="18" rx="5" fill={theme.buttonBg} />
          <path d="M115 58h14v18h-14Z" fill={theme.buttonText} opacity=".9" />
        </g>
      </g>
    </svg>
  )
}
