'use client'

import { useEffect, useRef, useState } from 'react'
import { demoCode, inOneWeek } from './games/coupon'
import { gameButton } from './games/game-shell'
import { type PlayCopy, PrizeTicket } from './games/prize-ticket'
import { Wheel, useWheel } from './games/wheel-game'
import styles from './landing.module.css'
import { addWin, readShopLink, shopName, useShop } from './shop-store'
import type { Lang } from './text'
import { type Prize, TRADE_COPY } from './trades'

/** The visitor's own game: their name and trade on a phone, playable to the coupon. */
export function HeroPhone({ lang, copy }: { lang: Lang; copy: PlayCopy }) {
  const { name, trade } = useShop()
  const { prizes, placeholder } = TRADE_COPY[lang][trade]
  const shop = shopName(name) || placeholder
  const [win, setWin] = useState<{ prize: Prize; code: string } | null>(null)
  const again = useRef<HTMLButtonElement>(null)
  const { wheel, spin, spinning } = useWheel(prizes, (prize) => {
    const code = demoCode()
    setWin({ prize, code })
    addWin({ prize: prize.name, code })
  })

  useEffect(readShopLink, [])
  // biome-ignore lint/correctness/useExhaustiveDependencies: another shop or trade starts a new game
  useEffect(() => setWin(null), [trade, name])
  useEffect(() => again.current?.focus({ preventScroll: true }), [win])

  return (
    <div className="relative h-[566px] w-[290px] rounded-[44px] bg-foreground p-[9px] text-center">
      <div className="relative flex h-full flex-col items-center overflow-hidden rounded-[35px] bg-card px-4 pb-6 pt-9">
        <span aria-hidden="true" className="absolute top-3 h-1.5 w-16 rounded-full bg-secondary" />
        <p className="text-xs text-muted-foreground">{copy.game}</p>
        <p className="mt-0.5 flex h-[58px] items-center text-balance font-display text-2xl font-bold leading-[1.15] tracking-tight [overflow-wrap:anywhere]">
          {shop}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{copy.title}</p>
        <Wheel wheel={wheel} prizes={prizes} retry={copy.retry} className="mt-7 size-[244px]" />
        <button type="button" className={`${gameButton} mt-auto w-full`} disabled={spinning} onClick={spin}>
          {copy.spin}
        </button>
        {win && <div className={`${styles.fade} absolute inset-0 bg-amber`} />}
      </div>

      {win && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center">
          <div role="status" className="w-[326px]">
            <PrizeTicket
              prize={win.prize}
              code={win.code}
              shop={shop}
              validUntil={inOneWeek(lang)}
              copy={copy}
            />
          </div>
          <p className={`${styles.fade} mt-6 max-w-[220px] text-[15px] font-medium leading-snug`}>
            {copy.wonNote}
          </p>
          <button
            ref={again}
            type="button"
            className={`${gameButton} mt-5`}
            onClick={() => {
              setWin(null)
              spin()
            }}
          >
            {copy.again}
          </button>
        </div>
      )}
    </div>
  )
}
