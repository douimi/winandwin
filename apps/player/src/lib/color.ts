/** Small hex colour helpers, so any merchant colour ends up readable. */
type Rgb = [number, number, number]

const INK = '#171321'
const WHITE = '#ffffff'

function toRgb(hex: string): Rgb {
  const raw = hex.trim().replace('#', '')
  const full = raw.length === 3 ? raw.replace(/./g, '$&$&') : raw
  if (!/^[0-9a-f]{6}$/i.test(full)) return [99, 102, 241]
  const n = Number.parseInt(full, 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
}

/** Blend `amount` (0 to 1) of `b` into `a`. */
export function mix(a: string, b: string, amount: number): string {
  const other = toRgb(b)
  const channels = toRgb(a).map((c, i) => Math.round(c + (other[i]! - c) * amount))
  return `#${channels.map((c) => c.toString(16).padStart(2, '0')).join('')}`
}

function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }) as Rgb
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio, 1 to 21. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/** The text colour that reads best on `background`: ink or white. */
export function readableOn(background: string): string {
  return contrast(WHITE, background) >= contrast(INK, background) ? WHITE : INK
}

/** Move a background away from its text colour until normal text passes AA. */
export function settle(background: string, ratio = 5): string {
  const text = readableOn(background)
  const away = text === WHITE ? '#000000' : WHITE
  let color = mix(background, background, 0)
  for (let i = 0; i < 12 && contrast(text, color) < ratio; i++) color = mix(color, away, 0.08)
  return color
}
