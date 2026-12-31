import { useEffect, useRef, useState } from 'preact/hooks'
import { buzz, prefersReducedMotion } from '../lib/feel'
import { useT } from '../lib/i18n'
import type { GameProps, SpinResult } from '../types'
import { PrizeList } from './prize-list'

const MISS_SYMBOLS = ['🍒', '🔔', '💎', '⭐', '🍋']
const REELS = [0, 1, 2]
/** Symbols per second at full speed */
const SPEED = 26
const HOLD_MS = 950

const symbolOf = (prize?: { emoji?: string }) => prize?.emoji || '🎁'

function shuffle<T>(items: T[]): T[] {
  const list = [...items]
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j]!, list[i]!]
  }
  return list
}

/** Three equal symbols for a win, three different ones for a loss: never an "almost". */
function finalSymbols(prizes: GameProps['prizes'], result: SpinResult): string[] {
  if (result.outcome === 'win') {
    const symbol = symbolOf(prizes.find((p) => p.name === result.prize?.name) ?? result.prize)
    return [symbol, symbol, symbol]
  }
  return shuffle(MISS_SYMBOLS).slice(0, 3)
}

export function Slots({ prizes, spinning, result, onPlay, onDone }: GameProps) {
  const t = useT()
  const [strips] = useState(() => {
    const symbols = [...new Set([...prizes.map(symbolOf), ...MISS_SYMBOLS])]
    return REELS.map(() => shuffle(symbols))
  })
  const length = strips[0]!.length
  const reels = useRef<(HTMLDivElement | null)[]>([])
  const positions = useRef([0, 0, 0])
  const latest = useRef({ result, onDone })
  latest.current = { result, onDone }
  const [won, setWon] = useState(false)

  // Each strip is printed twice and slides down; `position` counts symbols
  function paint(reel: number) {
    const el = reels.current[reel]
    const offset = ((positions.current[reel]! % length) + length) % length
    if (el) el.style.transform = `translateY(${((offset - length) / (length * 2 + 3)) * 100}%)`
  }

  useEffect(() => {
    REELS.forEach(paint)
    if (!spinning) return
    let frame = 0
    let timer = 0
    const start = performance.now()
    let previous = start
    let speed = 0
    let stops: { from: number; distance: number; duration: number }[] | null = null
    let brakedAt = 0
    const stopped = new Set<number>()

    const finish = () => {
      const win = latest.current.result?.outcome === 'win'
      setWon(win)
      if (win) buzz([30, 50, 80])
      timer = window.setTimeout(() => latest.current.onDone(), HOLD_MS)
    }

    const planStops = (answer: SpinResult) =>
      finalSymbols(prizes, answer).map((symbol, reel) => {
        // The middle row shows strip[(length - position + 1) % length]
        const goal = length + 1 - strips[reel]!.indexOf(symbol)
        const from = positions.current[reel]!
        const rest = (((goal - from) % length) + length) % length
        const distance = rest + length * Math.ceil((14 + reel * 13) / length)
        return { from, distance, duration: (2000 * distance) / SPEED }
      })

    const tick = (now: number) => {
      const dt = Math.min(64, now - previous) / 1000
      previous = now
      if (!stops) {
        speed = Math.min(SPEED, speed + 70 * dt)
        REELS.forEach((reel) => {
          // Reels start one after the other
          if (now - start > reel * 90) positions.current[reel]! += speed * dt
          paint(reel)
        })
        const answer = latest.current.result
        if (answer && speed === SPEED) {
          stops = planStops(answer)
          brakedAt = now
        }
      } else {
        for (const reel of REELS) {
          const { from, distance, duration } = stops[reel]!
          const p = Math.min(1, (now - brakedAt) / duration)
          positions.current[reel] = from + distance * (1 - (1 - p) ** 2)
          paint(reel)
          if (p === 1 && !stopped.has(reel)) {
            stopped.add(reel)
            buzz(18)
            reels.current[reel]?.parentElement?.classList.add('is-stopped')
          }
        }
        if (stopped.size === 3) return finish()
      }
      frame = requestAnimationFrame(tick)
    }

    const jump = () => {
      const answer = latest.current.result
      if (!answer) {
        frame = requestAnimationFrame(jump)
        return
      }
      planStops(answer).forEach(({ from, distance }, reel) => {
        positions.current[reel] = from + distance
        paint(reel)
      })
      finish()
    }

    reels.current.forEach((el) => el?.parentElement?.classList.remove('is-stopped'))
    frame = requestAnimationFrame(prefersReducedMotion() ? jump : tick)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }, [spinning])

  return (
    <>
      <div class="stage">
        <div class={`machine${spinning ? ' is-pulled' : ''}${won ? ' is-won' : ''}`} dir="ltr" onClick={onPlay} aria-hidden="true">
          <div class="machine-lamps">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</div>
          <div class="machine-window">
            {strips.map((strip, reel) => (
              <div class="reel" key={reel}>
                <div class="reel-strip" ref={(el) => { reels.current[reel] = el }}>
                  {[...strip, ...strip, ...strip.slice(0, 3)].map((symbol, i) => <span key={i}>{symbol}</span>)}
                </div>
              </div>
            ))}
            <div class="payline" />
          </div>
          <div class="machine-tray" />
          <div class="lever"><i /></div>
        </div>
      </div>
      <button class="button button-play" type="button" onClick={onPlay} disabled={spinning}>
        {spinning ? t.player.pulling : t.player.pull}
      </button>
      <PrizeList prizes={prizes} title={t.player.threeSame} />
    </>
  )
}
