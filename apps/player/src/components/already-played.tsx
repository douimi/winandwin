import { fill, useT } from '../lib/i18n'
import { readPrize } from '../lib/saved-prize'
import type { GameConfig, PlayerState } from '../types'
import { Invitations } from './invitations'
import { NextGame } from './next-game'
import { Page } from './page'
import { Ticket } from './ticket'

interface Props {
  playerState: PlayerState
  config: GameConfig
}

export function AlreadyPlayedScreen({ playerState, config }: Props) {
  const t = useT().player
  const shopName = config.merchantName
  const { lastCoupon: coupon, lastPlayResult, maxWinsReached, nextPlayAt } = playerState

  if (lastPlayResult === 'win' && coupon) {
    return (
      <Page>
        <h1>{t.yourCoupon}</h1>
        <Ticket shopName={shopName} coupon={coupon} prize={readPrize(coupon.code)} />
        {nextPlayAt && <NextGame at={new Date(nextPlayAt).getTime()} />}
        <Invitations config={config} />
      </Page>
    )
  }

  return (
    <Page class="is-centered">
      <h1>{maxWinsReached ? t.maxWinsReached : t.alreadyPlayed}</h1>
      <p class="lead">
        {maxWinsReached ? t.maxWinsMessage : fill(t.loseMessage, { shop: shopName })}
      </p>
      {!maxWinsReached && (nextPlayAt
        ? <NextGame at={new Date(nextPlayAt).getTime()} />
        : <p class="lead">{t.comeBackLater}</p>)}
      <Invitations config={config} />
    </Page>
  )
}
