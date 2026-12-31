import { Page, PlayerButton, playerTexts, titleFont } from './player-ui'
import type { PlayerLook } from './types'

/** The screen a winner gets: the prize comes out on a ticket, then the form for the coupon. */
export function PrizeScreen({ look }: { look: PlayerLook }) {
  const { theme, game } = look
  const t = playerTexts(look)
  const prize = game.prizes[0]

  return (
    <Page look={look}>
      <p className="mt-2 leading-[1.08]" style={{ ...titleFont(theme), fontSize: theme.titleSize }}>
        {t.congratulations}
      </p>
      <div className="mb-5 mt-4 w-full max-w-[360px]">
        <div className="relative z-10 h-3.5 rounded-full" style={{ background: theme.wheelBorder }} />
        <div
          className="ticket mx-3 -mt-[7px] text-start text-[#171321] [--notch-y:112px]"
          style={{ background: theme.paper }}
        >
          <div className="flex h-28 items-center gap-3.5 px-5 pt-2">
            <span className="text-[52px] leading-none">{prize?.emoji || '🎁'}</span>
            <div className="min-w-0">
              <p className="text-sm text-[#56505f]">{look.merchantName}</p>
              <p className="text-2xl leading-[1.12]" style={titleFont(theme)}>
                {prize?.name ?? t.yourPrize}
              </p>
            </div>
          </div>
          <div className="mx-4 border-t-[3px] border-dotted border-[#8d8798] pb-4 pt-4">
            <p className="rounded-lg border-2 border-dashed border-[#a8a2b1] p-3 text-center text-[15px] text-[#56505f]">
              {t.codeSoon}
            </p>
          </div>
        </div>
      </div>
      <p className="text-lg font-bold">{t.enterDetails}</p>
      <div className="mt-3.5 w-full max-w-[340px] space-y-3.5 text-start">
        {[t.name, t.email].map((label) => (
          <div key={label}>
            <p className="mb-1.5 font-semibold">{label}</p>
            <div
              className="h-[52px] border-2 border-[#6d6878] bg-white"
              style={{ borderRadius: `min(${theme.radius}, 14px)` }}
            />
          </div>
        ))}
        <PlayerButton theme={theme}>{t.claimPrize}</PlayerButton>
      </div>
    </Page>
  )
}
