import type { AnalyticsData, AnalyticsPeriod } from '@/lib/api'
import type { AnalyticsText } from './text'

/** Under this many events, a percentage says more about chance than about the shop. */
const ENOUGH = 10
/** Changes smaller than this are noise */
const STABLE_PCT = 5

export type Trend =
  | { kind: 'none' }
  | { kind: 'few' }
  | { kind: 'same' }
  /** pct is null when the API only says "+100%": it also uses it when there was nothing before */
  | { kind: 'up'; pct: number | null }
  | { kind: 'down'; pct: number }

/** Reads the API's "+30%", and refuses to conclude when it would be misleading. */
export function readTrend(change: string, current: number, period: AnalyticsPeriod): Trend {
  const pct = Number.parseInt(change, 10)
  // Today is not over: comparing it with a full day would be unfair
  if (Number.isNaN(pct) || period === 'all' || period === 'today') return { kind: 'none' }
  if (pct < 0 && current * (100 / (100 + pct || 1)) >= ENOUGH) {
    return -pct < STABLE_PCT ? { kind: 'same' } : { kind: 'down', pct: -pct }
  }
  if (current < ENOUGH) return { kind: 'few' }
  if (pct < STABLE_PCT) return { kind: 'same' }
  return { kind: 'up', pct: pct === 100 ? null : pct }
}

export function playingAnswer(
  data: AnalyticsData,
  period: AnalyticsPeriod,
  t: AnalyticsText,
  format: (n: number) => string,
): string {
  const played = data.kpis.gamesPlayed
  const plays = t.plays(format(played), played === 1)
  const during = t.during[period]
  const before = t.before[period]
  if (period === 'today') {
    const yesterday = data.weeklyActivity.at(-2)?.count ?? 0
    return t.playing.today(t.plays(format(played), played === 1), t.plays(format(yesterday), yesterday === 1))
  }
  if (played === 0) return t.playing.none(during)
  const trend = readTrend(data.kpis.gamesPlayedChange, played, period)
  switch (trend.kind) {
    case 'up':
      return trend.pct === null
        ? t.playing.upFromLow(plays, during, before)
        : t.playing.up(plays, during, trend.pct, before)
    case 'down':
      return t.playing.down(plays, during, trend.pct, before)
    case 'same':
      return t.playing.same(plays, during, before)
    case 'few':
      return t.playing.few(plays, during)
    default:
      return t.playing.total(plays, during)
  }
}

export function actionsAnswer(
  data: AnalyticsData,
  period: AnalyticsPeriod,
  t: AnalyticsText,
  format: (n: number) => string,
  topName: string | null,
): string {
  const done = data.kpis.actionsCompleted
  const during = t.during[period]
  if (done === 0) return t.actions.none(during)
  if (done === 1) return t.actions.one(during)
  const top = data.topActions[0]
  return top && topName && top.count > 1
    ? t.actions.top(format(done), during, topName, format(top.count))
    : t.actions.totalOnly(format(done), during)
}

export function prizesAnswer(
  data: AnalyticsData,
  period: AnalyticsPeriod,
  t: AnalyticsText,
  format: (n: number) => string,
  winsVisible: boolean,
): string {
  const { gamesPlayed, couponsRedeemed } = data.kpis
  const wins = winsOf(data)
  const redeemed =
    couponsRedeemed === 0 ? t.prizes.noneRedeemed : t.prizes.redeemed(format(couponsRedeemed), couponsRedeemed === 1)
  if (!winsVisible) return couponsRedeemed === 0 ? t.prizes.none(t.during[period]) : redeemed
  if (wins === 0) return `${t.prizes.noWin(t.during[period])} ${redeemed}`
  return `${t.prizes.ratio(Math.round(gamesPlayed / wins))} ${redeemed}`
}

/** The API sends the funnel as players, plays, wins, redeemed. */
export const winsOf = (data: AnalyticsData): number => data.funnel[2]?.value ?? 0

/** A round axis end just above the highest value, and even so that its half is whole. */
export function niceMax(max: number): number {
  if (max <= 4) return 4
  const unit = 10 ** Math.floor(Math.log10(max))
  const step = [1, 2, 4, 6, 8, 10].find((s) => s * unit >= max) ?? 10
  return step === 1 && unit === 1 ? 2 : step * unit
}
