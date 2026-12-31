import type { ReactNode } from 'react'
import { readableOn } from './atmospheres'
import { PreviewBoxes, PreviewSlots } from './other-games'
import { Page, playerTexts, titleFont } from './player-ui'
import type { PlayerLook } from './types'
import { PreviewWheel } from './wheel'

/** What customers see when they scan the QR code. `children` lies over the page. */
export function PlayerScreen({ look, children }: { look: PlayerLook; children?: ReactNode }) {
  const { theme, game } = look
  const t = playerTexts(look)

  return (
    <Page look={look}>
      {(look.showLogo || look.showName) && (
        <div className="mb-3 flex max-w-full items-center gap-2.5">
          {look.showLogo && (
            <span
              className="flex size-11 shrink-0 items-center justify-center overflow-hidden text-[22px] leading-none"
              style={{
                ...titleFont(theme),
                borderRadius: `min(${theme.radius}, 14px)`,
                background: look.brandColor,
                color: readableOn(look.brandColor),
              }}
            >
              {look.logoUrl ? (
                <img src={look.logoUrl} alt="" className="size-full object-cover" />
              ) : (
                look.merchantName.charAt(0).toUpperCase()
              )}
            </span>
          )}
          {look.showName && <span className="truncate text-[17px] font-semibold">{look.merchantName}</span>}
        </div>
      )}
      <p
        className="max-w-full text-balance leading-[1.08] tracking-[-0.015em]"
        style={{ ...titleFont(theme), fontSize: theme.titleSize }}
      >
        {game.name || t.defaultGameTitle}
      </p>
      <p className="mt-1.5 line-clamp-2 max-w-[34ch] text-balance text-[17px]" style={{ color: theme.secondaryText }}>
        {look.description || game.description || t.defaultGameSubtitle}
      </p>
      {game.type === 'slots' ? (
        <PreviewSlots look={look} />
      ) : game.type === 'mystery_box' ? (
        <PreviewBoxes look={look} />
      ) : (
        <PreviewWheel look={look} />
      )}
      <p className="pt-10 text-[13px]" style={{ color: theme.secondaryText }}>
        {t.poweredBy}
      </p>
      {children}
    </Page>
  )
}
