import type { Merchant } from '@winandwin/shared'
import { type AtmosphereTheme, getAtmosphere } from '../../settings/player-preview/atmospheres'

/** What the customer page takes from the shop's settings. */
export interface GameLook {
  theme: AtmosphereTheme
  /** Behind the shop's initial when there is no logo */
  brandColor: string
  logoUrl: string
  showLogo: boolean
  showName: boolean
  /** Shown instead of the game's own welcome line when set */
  shopDescription: string
  /** Language of the customer page; null follows the dashboard's */
  language: string | null
}

const JOYFUL = getAtmosphere('joyful')

export const DEFAULT_LOOK: GameLook = {
  theme: JOYFUL,
  brandColor: JOYFUL.buttonBg,
  logoUrl: '',
  showLogo: true,
  showName: true,
  shopDescription: '',
  language: null,
}

/** The API returns these columns although the shared type omits them. */
type MerchantLook = Merchant &
  Partial<
    Record<'atmosphere' | 'customColor1' | 'customColor2' | 'customColor3' | 'language', string | null> &
      Record<'showLogo' | 'showName', boolean | null>
  >

/** Colour of shops that never chose one: the player ignores it too. */
const UNSET_BRAND = '#6366f1'

export function lookOf(merchant: Merchant): GameLook {
  const m = merchant as MerchantLook
  const theme = getAtmosphere(m.atmosphere || 'joyful', {
    c1: m.customColor1 || '#6366f1',
    c2: m.customColor2 || '#ec4899',
    c3: m.customColor3 || '#f59e0b',
  })
  const ownBrand = m.atmosphere !== 'custom' && m.primaryColor && m.primaryColor.toLowerCase() !== UNSET_BRAND
  return {
    theme,
    brandColor: ownBrand ? (m.primaryColor as string) : theme.buttonBg,
    logoUrl: m.logoUrl ?? '',
    showLogo: m.showLogo !== false,
    showName: m.showName !== false,
    shopDescription: m.description ?? '',
    language: m.language ?? null,
  }
}
