import type { SpinResult } from '../types'

const KEY = 'winandwin_last_prize'
type Prize = NonNullable<SpinResult['prize']>

/** The state API returns the coupon without its prize: keep the name on this phone. */
export function savePrize(code: string, prize: Prize) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ code, prize }))
  } catch { /* storage unavailable */ }
}

export function readPrize(code: string): Prize | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as { code?: string; prize?: Prize }
    return saved.code === code ? saved.prize : undefined
  } catch {
    return undefined
  }
}
