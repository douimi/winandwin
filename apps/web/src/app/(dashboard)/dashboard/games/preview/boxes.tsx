import { cn } from '@winandwin/ui'
import { useState } from 'react'
import { type AtmosphereTheme, contrast } from '../../settings/player-preview/atmospheres'
import type { GameVisualProps } from './phone-preview'

/** Boxes stand out from the page, and their ribbon from the box (as in the player). */
function boxColors(theme: AtmosphereTheme, index: number): { box: string; ribbon: string } {
  const visible = theme.wheelColors.filter((c) => contrast(c, theme.ground) >= 1.35)
  const palette = visible.length > 1 ? visible : [theme.buttonBg]
  const box = palette[index % palette.length] ?? theme.buttonBg
  const ribbon = [theme.wheelColors[(index + 1) % theme.wheelColors.length], '#ffffff', theme.primaryText].find(
    (c) => c !== undefined && contrast(c, box) >= 1.8 && contrast(c, theme.ground) >= 1.2,
  )
  return { box, ribbon: ribbon ?? theme.primaryText }
}

export function BoxesVisual({ prizes, outcome, playing, finished, onPlay, look, texts }: GameVisualProps) {
  const [picked, setPicked] = useState<number | null>(null)
  // As on the customer page: 3 to 6 boxes depending on the number of prizes
  const count = Math.min(Math.max(prizes.length + 2, 3), 6)

  return (
    <div className={cn('flex flex-wrap justify-center gap-x-3.5 gap-y-[18px]', count === 4 ? 'w-[250px]' : 'w-[318px]')}>
      {Array.from({ length: count }, (_, i) => {
        const { box, ribbon } = boxColors(look.theme, i)
        const open = finished && picked === i
        return (
          <button
            key={`box-${i + 1}`}
            type="button"
            aria-label={texts.box.replace('{number}', String(i + 1))}
            disabled={playing}
            onClick={() => {
              setPicked(i)
              onPlay()
            }}
            className={cn(
              'relative w-24 transition-[transform,opacity] duration-300 hover:-translate-y-1',
              playing && picked === i && 'scale-115 -rotate-3',
              playing && picked !== i && 'scale-90 opacity-50',
            )}
          >
            {open && outcome !== null && (
              <span className="absolute inset-x-0 top-0 text-[44px] leading-none">{prizes[outcome]?.emoji}</span>
            )}
            <svg viewBox="0 0 100 104" className="relative overflow-visible" aria-hidden="true">
              <path d="M12 46h76v48a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6Z" fill={box} />
              <path d="M12 46h76v9H12Z" opacity=".16" />
              <path d="M42 46h16v54H42Z" fill={ribbon} />
              <g
                className="transition-[transform,opacity] duration-300"
                style={open ? { transform: 'translate(26px, -34px) rotate(24deg)', opacity: 0 } : undefined}
              >
                <path
                  d="M50 25C40 4 20 2 18 13c-2 9 14 13 32 12ZM50 25C60 4 80 2 82 13c2 9-14 13-32 12Z"
                  fill="none"
                  stroke={ribbon}
                  strokeWidth="8"
                  strokeLinejoin="round"
                />
                <rect x="6" y="26" width="88" height="22" rx="5" fill={box} />
                <path d="M42 26h16v22H42Z" fill={ribbon} />
              </g>
            </svg>
          </button>
        )
      })}
    </div>
  )
}
