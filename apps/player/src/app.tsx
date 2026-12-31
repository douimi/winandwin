import { AlreadyPlayedScreen } from './components/already-played'
import { GameScreen } from './components/game-screen'
import { LoadingScreen } from './components/loading-screen'
import { LoseScreen } from './components/lose-screen'
import { ErrorScreen, NoticeScreen } from './components/notice-screen'
import { WinScreen } from './components/win-screen'
import { useSession } from './hooks/use-session'
import { fill, useT } from './lib/i18n'

export function App() {
  const session = useSession()
  const t = useT().player
  const { screen, config, error, playerState, result, theme } = session
  const photo = config?.game.branding.backgroundUrl

  return (
    <>
      {photo && <div class="photo" style={{ backgroundImage: `url(${JSON.stringify(photo)})` }} />}
      {renderScreen()}
    </>
  )

  function renderScreen() {
    if (error) return <ErrorScreen error={error} onRetrySpin={session.retrySpin} />
    if (screen === 'merchant-disabled') {
      return <NoticeScreen title={t.gameUnavailable} text={t.gameUnavailableDetail} />
    }
    if (!config || screen === 'loading') return <LoadingScreen />

    const shopName = config.merchantName
    switch (screen) {
      case 'game':
        return <GameScreen session={session} config={config} />
      case 'register':
      case 'result':
        if (result?.outcome === 'win') {
          return (
            <WinScreen
              shopName={shopName}
              theme={theme}
              result={result}
              registered={screen === 'result'}
              delivery={session.delivery}
              email={session.email}
              justWon={session.justWon}
              onRegister={session.register}
            />
          )
        }
        return (
          <LoseScreen
            config={config}
            theme={theme}
            nextAction={session.nextAction}
            canReplay={session.canReplay}
            onReplay={session.playAgain}
          />
        )
      case 'already-played':
        return playerState && <AlreadyPlayedScreen playerState={playerState} shopName={shopName} />
      case 'limit-reached':
        return <NoticeScreen title={t.gamePaused} text={fill(t.gamePausedMessage, { shop: shopName })} />
    }
  }
}
