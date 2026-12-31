import { fill, useT } from '../lib/i18n'
import { readPrize } from '../lib/saved-prize'
import type { PlayerState } from '../types'
import { NextGame } from './next-game'
import { Page } from './page'
import { Ticket } from './ticket'

interface Props {
  playerState: PlayerState
  shopName: string
}

export function AlreadyPlayedScreen({ playerState, shopName }: Props) {
  const t = useT().player
  const { lastCoupon: coupon, lastPlayResult, maxWinsReached, allCtasCompleted, nextPlayAt } = playerState

  if (lastPlayResult === 'win' && coupon) {
    return (
      <Page>
        <h1>{t.yourCoupon}</h1>
        <Ticket shopName={shopName} coupon={coupon} prize={readPrize(coupon.code)} />
        {/* With every action done, waiting would not give another game */}
        {nextPlayAt && !allCtasCompleted && <NextGame at={new Date(nextPlayAt).getTime()} />}
      </Page>
    )
  }

  return (
    <Page class="is-centered">
      <h1>{maxWinsReached ? t.maxWinsReached : t.alreadyPlayed}</h1>
      <p class="lead">
        {maxWinsReached ? t.maxWinsMessage : allCtasCompleted ? t.allDone : fill(t.loseMessage, { shop: shopName })}
      </p>
      {!maxWinsReached && !allCtasCompleted && (nextPlayAt
        ? <NextGame at={new Date(nextPlayAt).getTime()} />
        : <p class="lead">{t.comeBackLater}</p>)}
    </Page>
  )
}
