const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function demoCode() {
  return Array.from({ length: 8 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join('')
}

export function inOneWeek(lang: string) {
  const date = new Date(Date.now() + 7 * 24 * 3600 * 1000)
  return date.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long' })
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Lets the visitor see the winning wedge or symbols before the coupon covers them. */
export function beforeCoupon() {
  return new Promise((resolve) => setTimeout(resolve, prefersReducedMotion() ? 0 : 450))
}

/** Runs an animation to its end; a cancelled or skipped one counts as finished. */
export async function animate(
  element: HTMLElement | null,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
) {
  if (!element || prefersReducedMotion()) return
  await element.animate(keyframes, options).finished.catch(() => undefined)
}
