'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import styles from '../landing.module.css'
import { addWin, shopName, useShop } from '../shop-store'
import type { Lang } from '../text'
import { type Prize, TRADE_COPY } from '../trades'
import { BoxArt } from './box-art'
import { animate, beforeCoupon, demoCode, inOneWeek } from './coupon'
import { GameShell, gameButton } from './game-shell'
import { type PlayCopy, PrizeTicket } from './prize-ticket'
import { CELL, SlotsArt } from './slots-art'
import { Wheel, useWheel } from './wheel-game'

export type GameKind = 'wheel' | 'slots' | 'box'
interface GameProps {
  prizes: Prize[]
  copy: PlayCopy
  won: boolean
  onWin: (prize: Prize) => void
  onReplay: () => void
  ticket: React.ReactNode
}

/** One playable game of the games section, with the prizes of the visitor's trade. */
export default function LiveGame({ kind, lang, copy }: { kind: GameKind; lang: Lang; copy: PlayCopy }) {
  const { name, trade } = useShop()
  const { prizes, placeholder } = TRADE_COPY[lang][trade]
  const [win, setWin] = useState<{ prize: Prize; code: string } | null>(null)

  const Game = { wheel: WheelGame, slots: SlotsGame, box: BoxGame }[kind]
  return (
    <Game
      prizes={prizes}
      copy={copy}
      won={win !== null}
      onReplay={() => setWin(null)}
      onWin={(prize) => {
        const code = demoCode()
        setWin({ prize, code })
        addWin({ prize: prize.name, code })
      }}
      ticket={
        win && (
          <PrizeTicket
            prize={win.prize}
            code={win.code}
            shop={shopName(name) || placeholder}
            validUntil={inOneWeek(lang)}
            copy={copy}
          />
        )
      }
    />
  )
}

function WheelGame({ prizes, copy, won, onWin, onReplay, ticket }: GameProps) {
  const { wheel, spin, spinning } = useWheel(prizes, onWin)
  return (
    <GameShell
      prize={ticket}
      action={
        <button
          type="button"
          className={gameButton}
          disabled={spinning}
          onClick={() => {
            onReplay()
            spin()
          }}
        >
          {won ? copy.again : copy.spin}
        </button>
      }
    >
      <Wheel wheel={wheel} prizes={prizes} retry={copy.retry} className="size-[256px]" />
    </GameShell>
  )
}

const REEL_LENGTH = 18

function SlotsGame({ prizes, copy, won, onWin, onReplay, ticket }: GameProps) {
  const reels = useRef<(HTMLDivElement | null)[]>([])
  const [rest, setRest] = useState([0, 1, 2])
  const [round, setRound] = useState<{ strips: string[][]; prize: Prize } | null>(null)
  const [rolling, setRolling] = useState(false)
  const symbol = (index: number) => prizes[index % prizes.length]!.emoji

  function pull() {
    if (rolling) return
    onReplay()
    const target = Math.floor(Math.random() * prizes.length)
    const strips = rest.map((from, reel) =>
      Array.from({ length: REEL_LENGTH }, (_, row) => {
        if (row === 0) return symbol(from)
        return row === REEL_LENGTH - 1 ? symbol(target) : symbol(from + row * (reel + 1))
      }),
    )
    setRolling(true)
    setRest([target, target, target])
    setRound({ strips, prize: prizes[target]! })
  }

  // The new strips must be in the page before the reels can roll down them.
  // biome-ignore lint/correctness/useExhaustiveDependencies: one roll per round
  useLayoutEffect(() => {
    if (!round) return
    const end = `translateY(${-(REEL_LENGTH - 1) * CELL}px)`
    Promise.all(
      reels.current.map((reel, i) =>
        animate(reel, [{ transform: 'translateY(0)' }, { transform: end }], {
          duration: 1500 + i * 550,
          easing: 'cubic-bezier(0.2, 0.7, 0.15, 1)',
        }),
      ),
    )
      .then(beforeCoupon)
      .then(() => {
        setRolling(false)
        onWin(round.prize)
      })
  }, [round])

  return (
    <GameShell
      short
      prize={ticket}
      action={
        <button type="button" className={gameButton} disabled={rolling} onClick={pull}>
          {won ? copy.again : copy.pull}
        </button>
      }
    >
      <SlotsArt
        strips={round?.strips ?? rest.map((index) => [symbol(index)])}
        reel={(index, element) => {
          reels.current[index] = element
        }}
      />
    </GameShell>
  )
}

function BoxGame({ prizes, copy, won, onWin, onReplay, ticket }: GameProps) {
  const [picked, setPicked] = useState<number | null>(null)
  const [open, setOpen] = useState(false)

  async function pick(index: number, element: HTMLElement) {
    if (picked !== null) return
    setPicked(index)
    await animate(
      element,
      [0, -6, 5, -4, 0].map((angle) => ({ transform: `rotate(${angle}deg)` })),
      { duration: 520 },
    )
    setOpen(true)
    setTimeout(() => onWin(prizes[Math.floor(Math.random() * prizes.length)]!), 260)
  }

  return (
    <GameShell
      short
      prize={ticket}
      action={
        won ? (
          <button
            type="button"
            className={gameButton}
            onClick={() => {
              setPicked(null)
              setOpen(false)
              onReplay()
            }}
          >
            {copy.again}
          </button>
        ) : (
          <p className={`${styles.fade} text-base font-semibold`}>{copy.pick}</p>
        )
      }
    >
      <div className="grid w-full max-w-[300px] grid-cols-3 gap-4">
        {[0, 1, 2].map((index) => (
          <button
            key={index}
            type="button"
            aria-label={`${copy.box} ${index + 1}`}
            disabled={picked !== null}
            onClick={(event) => pick(index, event.currentTarget)}
            className={`rounded-lg transition-[translate,opacity] duration-200 ease-out hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground ${
              picked !== null && picked !== index ? 'opacity-40' : ''
            }`}
          >
            <BoxArt open={open && picked === index} />
          </button>
        ))}
      </div>
    </GameShell>
  )
}
