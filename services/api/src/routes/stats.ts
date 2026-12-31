import { Hono } from 'hono'
import { eq, and, gte, lt, sql, type SQL } from 'drizzle-orm'
import { players, gamePlays, coupons, prizes, merchants, platformSettings } from '@winandwin/db/schema'
import { TIER_LIMITS } from '@winandwin/shared/constants'
import { startOfMonth } from '../lib/tier-limits'
import type { AppEnv } from '../types'

export const statsRouter = new Hono<AppEnv>()

/** Number of rows, optionally only those matching a condition. */
function countRows(condition?: SQL) {
  return condition
    ? sql<number>`(count(*) filter (where ${condition}))::int`
    : sql<number>`count(*)::int`
}

/** Total length of the completedActions arrays (a play can have several). */
function sumActions(condition?: SQL) {
  const sum = sql`sum(jsonb_array_length(${gamePlays.completedActions}))`
  return condition
    ? sql<number>`coalesce(${sum} filter (where ${condition}), 0)::int`
    : sql<number>`coalesce(${sum}, 0)::int`
}

// GET /overview — Lifetime KPIs for a merchant (with today's active-players badge)
//
// Note: this endpoint used to return TODAY-only counts (gamesPlayedToday,
// actionsCompletedToday etc.). Merchants saw zeros on days with no activity
// even when their lifetime data was significant. KPIs now reflect totals;
// "Active Today" is the only time-windowed metric and is clearly labelled.
statsRouter.get('/overview', async (c) => {
  try {
    const db = c.get('db')
    const merchantId = c.req.query('merchantId')

    if (!merchantId) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'merchantId is required' } },
        400,
      )
    }

    const todayStart = new Date()
    todayStart.setUTCHours(0, 0, 0, 0)

    const [playersResult, playsResult, couponsResult] = await db.batch([
      // Players seen today
      db
        .select({ activeToday: countRows() })
        .from(players)
        .where(and(eq(players.merchantId, merchantId), gte(players.lastSeenAt, todayStart))),
      // Lifetime games played and actions completed
      db
        .select({ played: countRows(), actions: sumActions() })
        .from(gamePlays)
        .where(eq(gamePlays.merchantId, merchantId)),
      // Lifetime coupons redeemed
      db
        .select({ redeemed: countRows() })
        .from(coupons)
        .where(and(eq(coupons.merchantId, merchantId), eq(coupons.status, 'redeemed'))),
    ])

    return c.json({
      success: true,
      data: {
        activePlayersToday: playersResult[0]?.activeToday ?? 0,
        gamesPlayed: playsResult[0]?.played ?? 0,
        actionsCompleted: playsResult[0]?.actions ?? 0,
        couponsRedeemed: couponsResult[0]?.redeemed ?? 0,
      },
    })
  } catch (err) {
    console.error('Error getting overview stats:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to get stats' } },
      500,
    )
  }
})

// GET /analytics — period-aware KPIs (with previous-period delta), funnel,
// top actions, prize popularity, and a fixed-last-7-days plays chart.
//
// ?period= today | week | month | all   (default: month)
// 'all' returns lifetime totals and skips the change% (returns '').
statsRouter.get('/analytics', async (c) => {
  try {
    const db = c.get('db')
    const merchantId = c.req.query('merchantId')

    if (!merchantId) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'merchantId is required' } },
        400,
      )
    }

    type Period = 'today' | 'week' | 'month' | 'all'
    const periodParam = c.req.query('period') as Period | undefined
    const period: Period = (['today', 'week', 'month', 'all'] as const).includes(
      periodParam as Period,
    )
      ? (periodParam as Period)
      : 'month'

    // ── Date windows ────────────────────────────────────────────────
    // For 'today' we use calendar-day boundaries (UTC midnight). For week
    // and month we use rolling windows so the prior-period comparison is
    // a clean shift of the same length. 'all' has no time filter.
    const DAY_MS = 24 * 60 * 60 * 1000
    const now = new Date()
    const todayStart = new Date()
    todayStart.setUTCHours(0, 0, 0, 0)

    let range: { start: Date; priorStart: Date } | null = null
    if (period === 'today') {
      range = { start: todayStart, priorStart: new Date(todayStart.getTime() - DAY_MS) }
    } else if (period !== 'all') {
      const days = period === 'week' ? 7 : 30
      range = {
        start: new Date(now.getTime() - days * DAY_MS),
        priorStart: new Date(now.getTime() - 2 * days * DAY_MS),
      }
    }

    // Conditions for one timestamp column: the selected period, the previous
    // one, and both together (the only rows worth reading for the counters).
    // For 'all', `current` is undefined (= every row) and `prior` matches none.
    const during = (
      column: typeof players.createdAt | typeof gamePlays.playedAt | typeof coupons.redeemedAt,
    ) =>
      range
        ? {
            current: gte(column, range.start),
            prior: and(gte(column, range.priorStart), lt(column, range.start))!,
            both: gte(column, range.priorStart),
          }
        : { current: undefined, prior: sql`false`, both: undefined }
    const joined = during(players.createdAt)
    const played = during(gamePlays.playedAt)
    const redeemed = during(coupons.redeemedAt)

    const isMerchantPlay = eq(gamePlays.merchantId, merchantId)
    const isWin = eq(gamePlays.result, 'win')

    const sevenDaysAgo = new Date(now.getTime() - 7 * DAY_MS)
    sevenDaysAgo.setUTCHours(0, 0, 0, 0)
    const playedDay = sql<string>`to_char(${gamePlays.playedAt} at time zone 'UTC', 'YYYY-MM-DD')`

    const [playerCounts, playCounts, redeemedCounts, actionRows, prizeWinRows, dailyRows] =
      await db.batch([
        db
          .select({ current: countRows(joined.current), prior: countRows(joined.prior) })
          .from(players)
          .where(and(eq(players.merchantId, merchantId), joined.both)),
        db
          .select({
            current: countRows(played.current),
            prior: countRows(played.prior),
            currentActions: sumActions(played.current),
            priorActions: sumActions(played.prior),
            currentWins: countRows(and(isWin, played.current)),
          })
          .from(gamePlays)
          .where(and(isMerchantPlay, played.both)),
        db
          .select({ current: countRows(redeemed.current), prior: countRows(redeemed.prior) })
          .from(coupons)
          .where(
            and(eq(coupons.merchantId, merchantId), eq(coupons.status, 'redeemed'), redeemed.both),
          ),
        // Completed actions by type, most frequent first; ties keep the order
        // in which the actions were first seen
        db
          .select({ type: sql<string>`coalesce(action.type, 'null')`, count: countRows() })
          .from(gamePlays)
          .innerJoin(
            sql`lateral jsonb_array_elements_text(${gamePlays.completedActions}) with ordinality as action(type, position)`,
            sql`true`,
          )
          .where(and(isMerchantPlay, played.current))
          .groupBy(sql`action.type`)
          .orderBy(sql`count(*) desc, min(${gamePlays.playedAt}), min(action.position)`),
        // Actual WINS by prize, joined to prizes for the current name
        db
          .select({
            prizeId: gamePlays.prizeId,
            prizeName: prizes.name,
            prizeEmoji: prizes.emoji,
            count: countRows(),
          })
          .from(gamePlays)
          .leftJoin(prizes, eq(gamePlays.prizeId, prizes.id))
          .where(and(isMerchantPlay, isWin, played.current))
          .groupBy(gamePlays.prizeId, prizes.name, prizes.emoji),
        // Plays per UTC day, whatever the selected period
        db
          .select({ day: playedDay, count: countRows() })
          .from(gamePlays)
          .where(and(isMerchantPlay, gte(gamePlays.playedAt, sevenDaysAgo)))
          .groupBy(playedDay),
      ])

    const curPlayers = playerCounts[0]?.current ?? 0
    const curPlays = playCounts[0]?.current ?? 0
    const curActions = playCounts[0]?.currentActions ?? 0
    const curWins = playCounts[0]?.currentWins ?? 0
    const curRedeemed = redeemedCounts[0]?.current ?? 0
    const prevPlayers = playerCounts[0]?.prior ?? 0
    const prevPlays = playCounts[0]?.prior ?? 0
    const prevActions = playCounts[0]?.priorActions ?? 0
    const prevRedeemed = redeemedCounts[0]?.prior ?? 0

    // Change %. For 'all', skip the comparison entirely — there's no
    // "previous all-time", so the UI gets an empty string and renders
    // no trend arrow.
    function changePercent(current: number, previous: number): string {
      if (period === 'all') return ''
      if (previous === 0 && current === 0) return '0%'
      if (previous === 0) return '+100%'
      const pct = Math.round(((current - previous) / previous) * 100)
      return pct >= 0 ? `+${pct}%` : `${pct}%`
    }

    // ── Funnel (period-scoped) — Players → Plays → Wins → Redeemed ──
    const funnelMax = Math.max(curPlayers, curPlays, curWins, curRedeemed, 1)

    // ── Top actions (period-scoped) ──
    const actionIcons: Record<string, string> = {
      google_review: '⭐',
      instagram_follow: '📷',
      email_collect: '📧',
      visit_stamp: '📍',
      receipt_photo: '📄',
      tripadvisor_review: '🏨',
      facebook_like: '👍',
      tiktok_follow: '🎵',
      book_appointment: '📅',
      whatsapp_join: '💬',
      refer_friend: '👥',
      survey_feedback: '📋',
    }

    const actionLabels: Record<string, string> = {
      google_review: 'Google Review',
      instagram_follow: 'Instagram Follow',
      email_collect: 'Email Collection',
      visit_stamp: 'Visit Stamp',
      receipt_photo: 'Receipt Photo',
      tripadvisor_review: 'TripAdvisor Review',
      facebook_like: 'Facebook Like',
      tiktok_follow: 'TikTok Follow',
      book_appointment: 'Book Appointment',
      whatsapp_join: 'WhatsApp Join',
      refer_friend: 'Refer a Friend',
      survey_feedback: 'Survey Feedback',
    }

    const totalActionCount = actionRows.reduce((sum, r) => sum + r.count, 0)
    const topActions = actionRows.map(({ type, count }) => ({
      label: actionLabels[type] ?? type,
      icon: actionIcons[type] ?? '🎯',
      count,
      percentage: Math.round((count / totalActionCount) * 100),
    }))

    // ── Prize popularity (period-scoped) ──
    const totalPrizeCount = prizeWinRows.reduce((sum, r) => sum + r.count, 0)
    const prizePopularity = prizeWinRows
      .filter((r) => r.prizeName) // skip wins where the prize row was deleted
      .sort((a, b) => b.count - a.count)
      .map((r) => ({
        label: r.prizeName ?? 'Unknown',
        icon: r.prizeEmoji ?? '🏆',
        count: r.count,
        percentage: totalPrizeCount > 0 ? Math.round((r.count / totalPrizeCount) * 100) : 0,
      }))

    // ── Weekly activity chart — real per-day play counts for the last 7 days,
    // with zeros where there were no plays.
    const dailyMap = new Map<string, number>()
    for (const r of dailyRows) dailyMap.set(r.day, r.count)

    const weeklyActivity: { day: string; date: string; count: number }[] = []
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    for (let i = 6; i >= 0; i--) {
      const d = new Date(todayStart.getTime() - i * DAY_MS)
      const key = d.toISOString().slice(0, 10) // 'YYYY-MM-DD'
      weeklyActivity.push({
        day: dayNames[d.getUTCDay()] ?? '',
        date: key,
        count: dailyMap.get(key) ?? 0,
      })
    }

    return c.json({
      success: true,
      data: {
        period,
        kpis: {
          // KPI numbers for the selected period (or lifetime when period='all').
          totalPlayers: curPlayers,
          totalPlayersChange: changePercent(curPlayers, prevPlayers),
          gamesPlayed: curPlays,
          gamesPlayedChange: changePercent(curPlays, prevPlays),
          actionsCompleted: curActions,
          actionsCompletedChange: changePercent(curActions, prevActions),
          couponsRedeemed: curRedeemed,
          couponsRedeemedChange: changePercent(curRedeemed, prevRedeemed),
        },
        funnel: [
          { label: 'Unique Players', value: curPlayers, percentage: Math.round((curPlayers / funnelMax) * 100) },
          { label: 'Games Played', value: curPlays, percentage: Math.round((curPlays / funnelMax) * 100) },
          { label: 'Wins', value: curWins, percentage: Math.round((curWins / funnelMax) * 100) },
          { label: 'Coupons Redeemed', value: curRedeemed, percentage: Math.round((curRedeemed / funnelMax) * 100) },
        ],
        topActions,
        prizePopularity,
        weeklyActivity,
      },
    })
  } catch (err) {
    console.error('Error getting analytics:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to get analytics' } },
      500,
    )
  }
})

// GET /coupons — Coupon stats for a merchant
statsRouter.get('/coupons', async (c) => {
  try {
    const db = c.get('db')
    const merchantId = c.req.query('merchantId')

    if (!merchantId) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'merchantId is required' } },
        400,
      )
    }

    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

    const [counts] = await db
      .select({
        active: countRows(eq(coupons.status, 'active')),
        redeemedThisWeek: countRows(
          and(eq(coupons.status, 'redeemed'), gte(coupons.redeemedAt, oneWeekAgo)),
        ),
        total: countRows(),
      })
      .from(coupons)
      .where(eq(coupons.merchantId, merchantId))
    const { active, redeemedThisWeek, total } = counts!

    return c.json({
      success: true,
      data: {
        active,
        redeemedThisWeek,
        redemptionRate: total > 0 ? Math.round((redeemedThisWeek / total) * 100) : 0,
      },
    })
  } catch (err) {
    console.error('Error getting coupon stats:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to get coupon stats' } },
      500,
    )
  }
})

// GET /usage — Usage stats for a merchant (plays this month vs tier limit)
statsRouter.get('/usage', async (c) => {
  try {
    const db = c.get('db')
    const merchantId = c.req.query('merchantId')

    if (!merchantId) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'merchantId is required' } },
        400,
      )
    }

    const [[merchantResult, playsResult], dbSettings] = await Promise.all([
      db.batch([
        db
          .select({ subscriptionTier: merchants.subscriptionTier })
          .from(merchants)
          .where(eq(merchants.id, merchantId))
          .limit(1),
        db
          .select({ count: countRows() })
          .from(gamePlays)
          .where(
            and(eq(gamePlays.merchantId, merchantId), gte(gamePlays.playedAt, startOfMonth())),
          ),
      ]),
      // Read apart from the batch: if it fails, the default limits apply
      db
        .select({ value: platformSettings.value })
        .from(platformSettings)
        .where(eq(platformSettings.key, 'tier_limits'))
        .limit(1)
        .catch(() => []),
    ])

    if (merchantResult.length === 0) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Merchant not found' } },
        404,
      )
    }

    const tier = merchantResult[0]!.subscriptionTier as keyof typeof TIER_LIMITS

    const dbLimits = dbSettings[0]?.value as
      | Record<string, { monthlyPlays?: number } | undefined>
      | undefined
    // Not `??`: a limit saved as null must not fall back to the default
    const dbLimit = dbLimits?.[tier]?.monthlyPlays
    const monthlyLimit = dbLimit !== undefined ? dbLimit : (TIER_LIMITS[tier]?.monthlyPlays ?? 200)

    const playsThisMonth = playsResult[0]?.count ?? 0
    const isUnlimited = monthlyLimit === Number.POSITIVE_INFINITY
    const percentUsed = isUnlimited ? 0 : Math.round((playsThisMonth / monthlyLimit) * 100)

    return c.json({
      success: true,
      data: {
        playsThisMonth,
        monthlyLimit: isUnlimited ? null : monthlyLimit,
        tier,
        percentUsed,
      },
    })
  } catch (err) {
    console.error('Error getting usage stats:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to get usage stats' } },
      500,
    )
  }
})
