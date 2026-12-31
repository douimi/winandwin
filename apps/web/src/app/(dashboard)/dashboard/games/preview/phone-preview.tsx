'use client'

import { getTranslations, type Locale, type Translations } from '@winandwin/shared/i18n'
import { cn } from '@winandwin/ui'
import { useEffect, useRef, useState } from 'react'
import { useApp } from '@/lib/i18n/app-lang-context'
import { readableOn } from '../../settings/player-preview/atmospheres'
import { PlayerButton, titleFont } from '../../settings/player-preview/player-ui'
import { drawPrize, type OddsPrize } from '../editor/odds'
import { DEFAULT_EMOJI } from '../editor/prize-model'
import { EDITOR_TEXT } from '../editor/text'
import { BoxesVisual } from './boxes'
import type { GameLook } from './look'
import { SlotsVisual } from './slots'
import { WheelVisual } from './wheel'

export interface PreviewPrize extends OddsPrize {
  key: string
  name: string
  emoji: string
}

export interface GameVisualProps {
  prizes: { id: string; name: string; emoji: string }[]
  look: GameLook
  shopName: string
  /** Prize index won by the current play, null for a loss */
  outcome: number | null
  playing: boolean
  finished: boolean
  onPlay: () => void
  /** The customer page's own words, in the shop's language */
  texts: Translations['player']
}

const VISUALS: Record<string, { Visual: (props: GameVisualProps) => React.ReactNode; duration: number }> = {
  wheel: { Visual: WheelVisual, duration: 2500 },
  slots: { Visual: SlotsVisual, duration: 2300 },
  mystery_box: { Visual: BoxesVisual, duration: 700 },
}

interface PhonePreviewProps {
  type: string
  shopName: string
  gameName: string
  description?: string
  prizes: PreviewPrize[]
  globalWinRate: number
  look: GameLook
}

/** The customer's screen, playable: draws use the real odds, nothing is saved. */
export function PhonePreview({
  type,
  shopName,
  gameName,
  description,
  prizes,
  globalWinRate,
  look,
}: PhonePreviewProps) {
  const { lang } = useApp()
  const locale = (look.language ?? lang) as Locale
  const texts = getTranslations(locale).player
  const { theme } = look
  const [phase, setPhase] = useState<'idle' | 'playing' | 'finished'>('idle')
  const [outcome, setOutcome] = useState<number | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const { Visual, duration } = VISUALS[type] ?? VISUALS.wheel!

  useEffect(() => () => clearTimeout(timer.current), [])

  // Another game or prize list: forget the previous result
  const setup = `${type}/${prizes.length}`
  const [lastSetup, setLastSetup] = useState(setup)
  if (setup !== lastSetup) {
    setLastSetup(setup)
    setPhase('idle')
    setOutcome(null)
  }

  function play() {
    if (phase === 'playing' || prizes.length === 0) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    clearTimeout(timer.current)
    setOutcome(drawPrize(globalWinRate, prizes))
    setPhase('playing')
    timer.current = setTimeout(() => setPhase('finished'), calm ? 50 : duration)
  }

  const shown = prizes.map(({ key, name, emoji }) => ({
    id: key,
    name: name || EDITOR_TEXT[lang].unnamed,
    emoji: emoji || DEFAULT_EMOJI,
  }))
  const won = outcome === null ? null : shown[outcome]

  return (
    <div className="mx-auto w-[300px] rounded-[2.25rem] bg-foreground p-2.5 shadow-lg">
      <div className="h-[560px] overflow-clip rounded-[1.75rem]">
        {/* A 350 px wide phone, shown at 80 % */}
        <div
          lang={locale}
          className="flex h-[700px] w-[350px] origin-top-left scale-80 flex-col items-center px-4 pb-5 text-center"
          style={{
            background: theme.bgGradient,
            color: theme.primaryText,
            paddingTop: `calc(20px + ${theme.topInset})`,
          }}
        >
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
                    shopName.charAt(0).toUpperCase()
                  )}
                </span>
              )}
              {look.showName && <span className="truncate text-[17px] font-semibold">{shopName}</span>}
            </div>
          )}
          <p
            className="line-clamp-2 max-w-full text-balance leading-[1.08] tracking-[-0.015em]"
            style={{ ...titleFont(theme), fontSize: theme.titleSize }}
          >
            {gameName || texts.defaultGameTitle}
          </p>
          <p className="mt-1.5 line-clamp-2 text-balance text-[17px] leading-snug" style={{ color: theme.secondaryText }}>
            {look.shopDescription || description || texts.defaultGameSubtitle}
          </p>

          <div className="flex w-full flex-1 items-center justify-center">
            <Visual
              key={type}
              prizes={shown}
              look={look}
              shopName={shopName}
              outcome={outcome}
              playing={phase === 'playing'}
              finished={phase === 'finished'}
              onPlay={play}
              texts={texts}
            />
          </div>

          <div className="mb-2 flex h-14 w-full items-center justify-center" aria-live="polite">
            {phase === 'finished' ? (
              <p
                key={String(outcome)}
                className={cn('ticket max-w-full truncate px-7 py-3 text-lg font-bold', won ? '' : 'opacity-90')}
                style={{ background: theme.paper, color: readableOn(theme.paper) }}
              >
                {won ? `${won.emoji} ${won.name}` : texts.nextTime}
              </p>
            ) : (
              type === 'mystery_box' && <p className="text-lg font-bold">{texts.tapToReveal}</p>
            )}
          </div>

          {type !== 'mystery_box' && (
            <PlayerButton theme={theme} onClick={play}>
              {type === 'slots' ? texts.pull : texts.spin}
            </PlayerButton>
          )}
        </div>
      </div>
    </div>
  )
}
