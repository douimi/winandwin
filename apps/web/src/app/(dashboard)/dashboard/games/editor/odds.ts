/**
 * What the odds settings mean for the shop, played with the same rules as the
 * server (services/api/src/lib/game-engine.ts): one roll against the global win
 * rate, then a weighted pick among the prizes that still have stock. A win with
 * no prize left is a loss. Keep both files in step.
 */
export interface OddsPrize {
  winRate: number
  maxTotal: number | null
  maxPerDay: number | null
  totalWon: number
}

export const PLAYERS = 100

/** Index of the prize won, or null for a loss. */
export function drawPrize(
  globalWinRate: number,
  prizes: OddsPrize[],
  wonToday: number[] = [],
  random: () => number = Math.random,
): number | null {
  if (random() * 100 >= globalWinRate) return null

  const available = prizes.flatMap((prize, index) => {
    const today = wonToday[index] ?? 0
    const outOfStock = prize.maxTotal !== null && prize.totalWon + today >= prize.maxTotal
    const outForToday = prize.maxPerDay !== null && today >= prize.maxPerDay
    return outOfStock || outForToday ? [] : [index]
  })
  if (available.length === 0) return null

  const weight = (index: number) => prizes[index]?.winRate ?? 0
  let roll = random() * available.reduce((sum, index) => sum + weight(index), 0)
  for (const index of available) {
    roll -= weight(index)
    if (roll <= 0) return index
  }
  return available[0] ?? null
}

/** One possible day: 100 customers play once each. One entry per customer. */
export function playOneDay(
  globalWinRate: number,
  prizes: OddsPrize[],
  random: () => number = Math.random,
): (number | null)[] {
  const wonToday = prizes.map(() => 0)
  return Array.from({ length: PLAYERS }, () => {
    const won = drawPrize(globalWinRate, prizes, wonToday, random)
    if (won !== null) wonToday[won] = (wonToday[won] ?? 0) + 1
    return won
  })
}

/** Repeatable random numbers, so the average does not flicker while typing. */
function seededRandom(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Wins per prize for 100 customers on an average day. */
export function averageWins(globalWinRate: number, prizes: OddsPrize[]): number[] {
  const capped = prizes.some((p) => p.maxTotal !== null || p.maxPerDay !== null)
  if (!capped) {
    const total = prizes.reduce((sum, p) => sum + p.winRate, 0)
    return prizes.map((p) => (total > 0 ? (globalWinRate * p.winRate) / total : 0))
  }

  // Limits make the exact figure impractical to write down: play it out
  const days = 300
  const random = seededRandom(7)
  const wins = prizes.map(() => 0)
  for (let day = 0; day < days; day++) {
    for (const won of playOneDay(globalWinRate, prizes, random)) {
      if (won !== null) wins[won] = (wins[won] ?? 0) + 1
    }
  }
  return wins.map((count) => count / days)
}

/** Whole customers that add up to the rounded total (largest remainder). */
export function toWholeCustomers(wins: number[]): number[] {
  const whole = wins.map(Math.floor)
  let left = Math.round(wins.reduce((a, b) => a + b, 0)) - whole.reduce((a, b) => a + b, 0)
  const byRemainder = wins
    .map((value, index) => ({ index, rest: value - Math.floor(value) }))
    .sort((a, b) => b.rest - a.rest)
  for (const { index } of byRemainder) {
    if (left <= 0) break
    whole[index] = (whole[index] ?? 0) + 1
    left--
  }
  return whole
}
