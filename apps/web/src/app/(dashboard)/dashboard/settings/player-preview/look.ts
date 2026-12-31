import type { Draft } from '../model'
import { getAtmosphere } from './atmospheres'
import type { PlayerLook, PreviewGame } from './types'

const HEX = /^#[0-9a-fA-F]{6}$/
/** Colour given to shops that never chose one: the player ignores it too */
const DEFAULT_BRAND = '#6366f1'

export type CustomColors = { c1: string; c2: string; c3: string }

/** A colour being typed is not valid yet: grey until it is. */
export function customColors(draft: Draft): CustomColors {
  const safe = (color: string) => (HEX.test(color) ? color : '#888888')
  return { c1: safe(draft.customColor1), c2: safe(draft.customColor2), c3: safe(draft.customColor3) }
}

export function buildLook(draft: Draft, game: PreviewGame): PlayerLook {
  const theme = getAtmosphere(draft.atmosphere, customColors(draft))
  const ownBrand =
    draft.atmosphere !== 'custom' && draft.primaryColor.toLowerCase() !== DEFAULT_BRAND && HEX.test(draft.primaryColor)
  return {
    theme,
    brandColor: ownBrand ? draft.primaryColor : theme.buttonBg,
    merchantName: draft.name,
    showName: draft.showName,
    showLogo: draft.showLogo,
    logoUrl: draft.logoUrl,
    backgroundUrl: draft.backgroundUrl,
    description: draft.description,
    language: draft.language,
    replay: draft.ctaMode === 'replay_with_ctas',
    game,
  }
}
