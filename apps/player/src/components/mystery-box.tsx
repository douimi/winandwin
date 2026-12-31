import { useEffect, useRef, useState } from 'preact/hooks'
import type { AtmosphereTheme } from '../lib/atmospheres'
import { contrast } from '../lib/color'
import { buzz, prefersReducedMotion } from '../lib/feel'
import { fill, useT } from '../lib/i18n'
import type { GameProps } from '../types'
import { GiftBox } from './gift-box'
import { PrizeList } from './prize-list'

const PICK_KEY = 'winandwin_picked_box'

function savedPick(count: number): number | null {
  try {
    const pick = sessionStorage.getItem(PICK_KEY)
    return pick !== null && Number(pick) < count ? Number(pick) : null
  } catch {
    return null
  }
}

const SHAKE_MS = 1000
const REVEAL_MS = 1500

/** Boxes need to stand out from the page, and their ribbon from the box. */
function boxColors(theme: AtmosphereTheme, index: number): [string, string] {
  const visible = theme.wheelColors.filter((c) => contrast(c, theme.ground) >= 1.35)
  const palette = visible.length > 1 ? visible : [theme.buttonBg]
  const color = palette[index % palette.length]!
  const ribbon = [theme.wheelColors[(index + 1) % 6]!, '#ffffff', theme.primaryText]
    .find((c) => contrast(c, color) >= 1.8 && contrast(c, theme.ground) >= 1.2)
  return [color, ribbon ?? theme.primaryText]
}

interface Props extends GameProps {
  theme: AtmosphereTheme
  /** Back from the action's page */
  returned: boolean
}

/**
 * The customer picks a box first; the action comes next, then that very box
 * opens. The pick survives the trip to another site; if it cannot be read back,
 * the customer just taps a box again.
 */
export function MysteryBox({ prizes, theme, returned, spinning, result, onPlay, onDone }: Props) {
  const t = useT()
  const count = Math.min(Math.max(prizes.length + 2, 3), 6)
  const [picked, setPicked] = useState(() => (returned ? savedPick(count) : null))
  const [open, setOpen] = useState(false)
  const grid = useRef<HTMLDivElement>(null)
  const done = useRef(onDone)
  done.current = onDone

  const opening = spinning && result !== null && picked !== null
  const won = result?.outcome === 'win'

  useEffect(() => {
    if (!opening) return
    // Bring the chosen box to the middle of the grid
    const box = grid.current?.children[picked] as HTMLElement | undefined
    if (grid.current && box) {
      const x = grid.current.clientWidth / 2 - box.offsetLeft - box.offsetWidth / 2
      const y = grid.current.clientHeight / 2 - box.offsetTop - box.offsetHeight / 2
      box.style.transform = `translate(${x}px, ${y}px) scale(1.35)`
    }
    const wait = prefersReducedMotion() ? 0 : SHAKE_MS
    const reveal = setTimeout(() => {
      setOpen(true)
      buzz(won ? [30, 50, 80] : 20)
    }, wait)
    const finish = setTimeout(() => done.current(), wait + REVEAL_MS)
    return () => {
      clearTimeout(reveal)
      clearTimeout(finish)
    }
  }, [opening])

  function pick(index: number) {
    if (opening) return
    setPicked(index)
    try {
      sessionStorage.setItem(PICK_KEY, String(index))
    } catch { /* storage unavailable */ }
    buzz(12)
    if (!spinning) onPlay()
  }

  const hint = opening || (spinning && picked !== null)
    ? t.player.opening
    : spinning && result ? t.player.boxReady : t.player.tapToReveal

  return (
    <>
      <p class="hint" role="status">{hint}</p>
      <div class="stage">
        <div class={`boxes boxes-${count}${opening ? ' is-opening' : ''}`} ref={grid}>
          {Array.from({ length: count }, (_, i) => {
            const [color, ribbon] = boxColors(theme, i)
            const isPicked = picked === i
            return (
              <button
                key={i}
                type="button"
                class={`box${isPicked ? ' is-picked' : ''}`}
                aria-label={fill(t.player.box, { number: i + 1 })}
                aria-pressed={isPicked}
                onClick={() => pick(i)}
              >
                {isPicked && open && won && (
                  <span class="box-prize">{result.prize?.emoji || '🎁'}</span>
                )}
                <GiftBox color={color} ribbon={ribbon} open={isPicked && open} />
              </button>
            )
          })}
        </div>
      </div>
      <PrizeList prizes={prizes} title={t.player.prizes} />
    </>
  )
}
