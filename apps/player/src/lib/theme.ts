import type { GameConfig } from '../types'
import type { AtmosphereTheme } from './atmospheres'
import { contrast, readableOn } from './color'

/** Colours given to shops that never chose any: not worth showing as their brand. */
const DEFAULT_BRAND = '#6366f1'

/** Read by the inline script of index.html, so a second visit opens in the shop's colours. */
export const lookKey = (slug: string) => `winandwin_look:${slug}`

/** Apply the atmosphere to the document, for the CSS and the browser bars. */
export function applyTheme(theme: AtmosphereTheme, config: GameConfig, slug: string) {
  const primary = config.game.branding.primaryColor
  const brand = config.atmosphere === 'custom' || primary === DEFAULT_BRAND ? theme.buttonBg : primary
  const { buttonBg, buttonText, buttonGlow, paper } = theme
  // A button as pale as the paper of the sheet turns to ink there
  const onSheet = contrast(buttonBg, paper) >= 1.6 ? [buttonBg, buttonText, buttonGlow] : ['#171321', '#ffffff', '#56505f']
  const vars: Record<string, string> = {
    bg: theme.bgGradient,
    ground: theme.ground,
    text: theme.primaryText,
    muted: theme.secondaryText,
    card: theme.cardBg,
    line: theme.cardBorder,
    button: theme.buttonBg,
    'button-text': theme.buttonText,
    'button-edge': theme.buttonGlow,
    'sheet-button': onSheet[0]!,
    'sheet-button-text': onSheet[1]!,
    'sheet-button-edge': onSheet[2]!,
    paper: theme.paper,
    rim: theme.wheelBorder,
    'rim-dot': theme.wheelText,
    // Outline of what is painted in the button's colour next to the rim's
    outline: contrast(buttonBg, theme.wheelBorder) < 1.5 ? theme.ground : theme.wheelBorder,
    hub: theme.wheelCenter,
    brand,
    'brand-text': readableOn(brand),
    font: theme.fontFamily,
    'title-size': theme.titleSize,
    'title-weight': theme.fontWeight,
    radius: theme.radius,
    'top-inset': theme.topInset,
  }
  const root = document.documentElement
  for (const [name, value] of Object.entries(vars)) root.style.setProperty(`--${name}`, value)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.ground)
  try {
    const look = { ground: theme.ground, text: theme.primaryText, lang: config.language }
    localStorage.setItem(lookKey(slug), JSON.stringify(look))
  } catch { /* storage unavailable */ }
}
