import type { AtmosphereTheme } from './atmospheres'

/** What the player page shows, gathered from the merchant and the main game. */
export interface PlayerLook {
  theme: AtmosphereTheme
  /** Ground of the shop's initial when there is no logo */
  brandColor: string
  merchantName: string
  showName: boolean
  showLogo: boolean
  logoUrl: string
  backgroundUrl: string
  description: string
  language: string
  /** After a loss the customer may go on with the next action */
  replay: boolean
  game: PreviewGame
}

export interface PreviewGame {
  type: string
  name: string
  description?: string
  prizes: { id: string; name: string; emoji?: string }[]
}
