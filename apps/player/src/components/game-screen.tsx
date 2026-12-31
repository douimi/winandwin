import { type Session, SLUG } from '../hooks/use-session'
import { fill, useT } from '../lib/i18n'
import type { GameConfig, GameProps } from '../types'
import { ActionSheet } from './action-sheet'
import { MysteryBox } from './mystery-box'
import { Page } from './page'
import { Slots } from './slots'
import { Wheel } from './wheel'

export function GameScreen({ session, config }: { session: Session; config: GameConfig }) {
  const t = useT().player
  const { game } = config
  const { theme, spinning, result, action, nextAction } = session
  const short: Record<string, string> = t.ctaShort

  const props: GameProps = {
    prizes: game.prizes,
    spinning,
    result,
    onPlay: session.play,
    onDone: session.finishSpin,
  }

  return (
    <Page class={`game game-${game.type}`}>
      <ShopHeader config={config} />
      <h1>{game.name || t.defaultGameTitle}</h1>
      <p class="lead">{config.merchantDescription || game.description || t.defaultGameSubtitle}</p>
      {game.type === 'wheel' && <Wheel {...props} theme={theme} shopName={config.merchantName} logo={config.merchantLogo} />}
      {game.type === 'slots' && <Slots {...props} />}
      {game.type === 'mystery_box' && <MysteryBox {...props} theme={theme} returned={!!session.returnedFrom} />}
      <p class="before">
        {nextAction && !spinning && fill(t.beforePlaying, { action: short[nextAction.type] ?? nextAction.label })}
      </p>
      {session.actionOpen && action && (
        <ActionSheet
          key={action.type}
          config={config}
          action={action}
          slug={SLUG}
          returned={session.returnedFrom === action.type}
          done={session.doneEver}
          onClose={session.closeAction}
          onComplete={session.completeAction}
        />
      )}
    </Page>
  )
}

function ShopHeader({ config }: { config: GameConfig }) {
  const { merchantName, merchantLogo } = config
  if (config.showLogo === false && config.showName === false) return null
  return (
    <header class="shop">
      {config.showLogo !== false && (
        <span class="shop-logo">
          {merchantLogo
            ? <img src={merchantLogo} alt={config.showName === false ? merchantName : ''} />
            : merchantName.charAt(0).toUpperCase()}
        </span>
      )}
      {config.showName !== false && <span class="shop-name">{merchantName}</span>}
    </header>
  )
}
