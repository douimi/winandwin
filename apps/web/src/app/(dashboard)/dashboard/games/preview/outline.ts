import { type AtmosphereTheme, contrast } from '../../settings/player-preview/atmospheres'

/** Outline of shapes painted in the button's colour (apps/player/src/lib/theme.ts). */
export function outlineOf(theme: AtmosphereTheme): string {
  return contrast(theme.buttonBg, theme.wheelBorder) < 1.5 ? theme.ground : theme.wheelBorder
}
