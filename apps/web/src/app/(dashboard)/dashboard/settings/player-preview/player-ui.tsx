import { getTranslations, isRtl, type Locale } from '@winandwin/shared/i18n'
import type { CSSProperties, ReactNode } from 'react'
import { contrast, type AtmosphereTheme } from './atmospheres'
import type { PlayerLook } from './types'

/** Pieces of the player page (apps/player/src/styles), redrawn for the preview. */

export const playerTexts = (look: PlayerLook) => getTranslations(look.language as Locale).player

/** `player.cta`, `player.ctaShort`... only list the action types they apply to. */
export const textFor = (texts: Record<string, string>, type: string): string | undefined => texts[type]

export function titleFont(theme: AtmosphereTheme): CSSProperties {
  return {
    // The player bundles its own copy of our display font
    fontFamily: theme.fontFamily.includes('Bricolage') ? 'var(--font-display)' : theme.fontFamily,
    fontWeight: theme.fontWeight,
  }
}

export function Page({ look, children }: { look: PlayerLook; children: ReactNode }) {
  const { theme } = look
  const locale = look.language as Locale
  return (
    <div
      dir={isRtl(locale) ? 'rtl' : 'ltr'}
      lang={locale}
      className="relative flex h-full flex-col items-center overflow-hidden px-4 pb-3 text-center text-base"
      style={{ background: theme.bgGradient, color: theme.primaryText, paddingTop: `calc(16px + ${theme.topInset})` }}
    >
      {children}
      {look.backgroundUrl && (
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.12]"
          style={{ backgroundImage: `url(${JSON.stringify(look.backgroundUrl)})` }}
        />
      )}
    </div>
  )
}

/** Line around button-coloured shapes, as in apps/player/src/lib/theme.ts. */
export const outlineOf = (theme: AtmosphereTheme) =>
  contrast(theme.buttonBg, theme.wheelBorder) < 1.5 ? theme.ground : theme.wheelBorder

/** The thick-edged button of the player. A real button only when it does something. */
export function PlayerButton({
  theme,
  onClick,
  children,
}: { theme: AtmosphereTheme; onClick?: () => void; children: ReactNode }) {
  const style = {
    ...titleFont(theme),
    background: theme.buttonBg,
    color: theme.buttonText,
    borderRadius: theme.radius,
    boxShadow: `0 5px 0 ${theme.buttonGlow}`,
  }
  const className = 'flex min-h-[62px] w-full max-w-[340px] shrink-0 items-center justify-center px-6 text-[22px] leading-tight'
  return onClick ? (
    <button type="button" onClick={onClick} className={`${className} transition-transform active:translate-y-1`} style={style}>
      {children}
    </button>
  ) : (
    <span className={className} style={style}>
      {children}
    </span>
  )
}
