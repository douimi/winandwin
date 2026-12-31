import { useEffect, useState } from 'react'
import { outlineOf } from './outline'
import type { GameVisualProps } from './phone-preview'

const EXTRA_SYMBOLS = ['🍒', '🔔', '💎', '⭐', '🍋']
const REELS = [0, 1, 2]
/** When each reel stops, in ticks of 80 ms */
const STOPS = [12, 19, 27]

export function SlotsVisual({ prizes, outcome, playing, look }: GameVisualProps) {
  const { theme } = look
  const outline = outlineOf(theme)
  const [tick, setTick] = useState<number | null>(null)
  const symbols = [...new Set([...prizes.map((p) => p.emoji), ...EXTRA_SYMBOLS])]

  useEffect(() => {
    if (!playing) return
    setTick(0)
    const timer = setInterval(() => setTick((t) => (t ?? 0) + 1), 80)
    return () => clearInterval(timer)
  }, [playing])

  function symbolAt(reel: number, row: number): string | undefined {
    const at = (n: number) => symbols[((n % symbols.length) + symbols.length) % symbols.length]
    const spinning = tick !== null && playing && tick < (STOPS[reel] ?? 0)
    if (spinning) return at(-tick * (reel + 1) + row)
    if (tick === null || (tick === 0 && !playing)) return at(reel + row)
    if (row !== 0) return at(reel * 2 + row + 1)
    return outcome === null ? EXTRA_SYMBOLS[reel] : prizes[outcome]?.emoji
  }

  return (
    <div
      className="relative mr-8 rounded-b-[14px] rounded-t-[26px] border-[5px] px-3.5 pb-3.5"
      style={{ borderColor: outline, background: theme.buttonBg }}
    >
      <div className="flex justify-between px-2 py-3.5">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={`lamp-${i + 1}`} className="size-2.5 rounded-full" style={{ background: theme.buttonText }} />
        ))}
      </div>
      <div className="relative flex gap-1.5 rounded-[10px] p-1.5" style={{ background: outline }}>
        {REELS.map((reel) => (
          <div key={reel} className="h-[175px] w-[70px] overflow-hidden rounded-md bg-white">
            <div className="-mt-[17.5px]">
              {[-1, 0, 1].map((row) => (
                <span key={row} className="flex h-[70px] items-center justify-center text-[43px] leading-none">
                  {symbolAt(reel, row)}
                </span>
              ))}
            </div>
          </div>
        ))}
        {/* The middle row counts; the two others are dimmed */}
        <span className="absolute inset-x-1.5 top-1.5 h-[52px] rounded-t-md bg-foreground/45" />
        <span className="absolute inset-x-1.5 bottom-1.5 h-[52px] rounded-b-md bg-foreground/45" />
      </div>
      <div className="mx-6 mt-3.5 h-3 rounded-md" style={{ background: theme.buttonGlow }} />
      <div
        className="absolute -right-[39px] top-[34%] h-[26px] w-[34px] rounded-r-lg"
        style={{ background: theme.wheelBorder }}
      >
        <span
          className="absolute bottom-2 right-[5px] h-[84px] w-[9px] origin-bottom rounded transition-transform duration-300"
          style={{ background: theme.wheelBorder, transform: playing && (tick ?? 0) < 5 ? 'scaleY(-0.7)' : undefined }}
        >
          <span
            className="absolute -top-3 left-1/2 size-8 -translate-x-1/2 rounded-full border-4"
            style={{ borderColor: theme.wheelBorder, background: theme.wheelCenter }}
          />
        </span>
      </div>
    </div>
  )
}
