/** Physical feedback and motion preferences. */
export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function buzz(pattern: number | number[]) {
  // Missing on iOS, and refused before the first tap elsewhere
  try {
    navigator.vibrate?.(pattern)
  } catch { /* not allowed */ }
}
