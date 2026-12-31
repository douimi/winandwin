/**
 * The player's own theme code, shared at the source so the preview cannot
 * drift from the real page. These files depend on nothing else.
 */
export { getAtmosphere, type AtmosphereTheme } from '../../../../../../../player/src/lib/atmospheres'
export { contrast, readableOn } from '../../../../../../../player/src/lib/color'
export { buildWheelSegments, fitLabel } from '../../../../../../../player/src/lib/wheel-segments'

export const ATMOSPHERE_KEYS = ['joyful', 'premium', 'warm', 'kids', 'custom'] as const
