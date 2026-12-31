import { contrast } from './atmospheres'
import { PlayerButton, outlineOf, playerTexts } from './player-ui'
import type { PlayerLook } from './types'

const SYMBOLS = ['🍒', '🔔', '💎', '⭐', '🍋']

export function PreviewSlots({ look }: { look: PlayerLook }) {
  const { theme, game } = look
  const t = playerTexts(look)
  const symbols = [...new Set([...game.prizes.map((prize) => prize.emoji || '🎁'), ...SYMBOLS])]

  return (
    <>
      <div className="flex flex-1 items-center">
        <div
          dir="ltr"
          className="relative rounded-b-[14px] rounded-t-[26px] border-[5px] px-3.5 pb-3.5"
          style={{ borderColor: outlineOf(theme), background: theme.buttonBg }}
        >
          <div className="flex justify-between px-2 py-3.5">
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} className="size-2.5 rounded-full" style={{ background: theme.buttonText }} />
            ))}
          </div>
          <div className="relative flex gap-1.5 rounded-[10px] p-1.5" style={{ background: outlineOf(theme) }}>
            {[0, 1, 2].map((reel) => (
              <div key={reel} className="h-[185px] w-[74px] overflow-hidden rounded-md bg-white">
                <div className="-mt-[18px]">
                  {[0, 1, 2].map((row) => (
                    <span
                      key={row}
                      className={`flex h-[74px] items-center justify-center text-[46px] leading-none ${row === 1 ? '' : 'opacity-60'}`}
                    >
                      {symbols[(reel * 2 + row) % symbols.length]}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mx-6 mt-3.5 h-3 rounded-md" style={{ background: theme.buttonGlow }} />
        </div>
      </div>
      <PlayerButton theme={theme}>{t.pull}</PlayerButton>
    </>
  )
}

export function PreviewBoxes({ look }: { look: PlayerLook }) {
  const { theme, game } = look
  const count = Math.min(Math.max(game.prizes.length + 2, 3), 6)
  const visible = theme.wheelColors.filter((color) => contrast(color, theme.ground) >= 1.35)
  const palette = visible.length > 1 ? visible : [theme.buttonBg]

  return (
    <>
      <p className="mt-3.5 text-lg font-bold">{playerTexts(look).tapToReveal}</p>
      <div className="flex flex-1 items-center">
        <div className={`grid gap-x-3.5 gap-y-[18px] ${count === 4 ? 'w-[290px] grid-cols-2' : 'w-[350px] grid-cols-3'}`}>
          {Array.from({ length: count }, (_, i) => {
            const color = palette[i % palette.length] ?? theme.buttonBg
            const ribbon =
              [theme.wheelColors[(i + 1) % theme.wheelColors.length] ?? '#ffffff', '#ffffff'].find(
                (c) => contrast(c, color) >= 1.8 && contrast(c, theme.ground) >= 1.2,
              ) ?? theme.primaryText
            return (
              <svg key={i} viewBox="0 0 100 104">
                <path d="M12 46h76v48a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6Z" fill={color} />
                <path d="M12 46h76v9H12Z" opacity=".16" />
                <path d="M42 46h16v54H42Z" fill={ribbon} />
                <path
                  d="M50 25C40 4 20 2 18 13c-2 9 14 13 32 12ZM50 25C60 4 80 2 82 13c2 9-14 13-32 12Z"
                  fill="none"
                  stroke={ribbon}
                  strokeWidth="8"
                  strokeLinejoin="round"
                />
                <rect x="6" y="26" width="88" height="22" rx="5" fill={color} />
                <path d="M42 26h16v22H42Z" fill={ribbon} />
              </svg>
            )
          })}
        </div>
      </div>
    </>
  )
}
