import { Hono } from 'hono'
import { and, desc, eq, gte, ilike, inArray, isNotNull, or, sql, type SQL } from 'drizzle-orm'
import { merchants, games, gamePlays, players, coupons, ctas, users, platformSettings, prizes } from '@winandwin/db/schema'
import { TIER_LIMITS } from '@winandwin/shared/constants'
import { sendPasswordResetEmail } from '../lib/email'
import { startOfMonth } from '../lib/tier-limits'
import type { AppEnv } from '../types'

export const adminRouter = new Hono<AppEnv>()

// POST /emails/password-reset — Sent for the web app, which holds no email key
adminRouter.post('/emails/password-reset', async (c) => {
  const { to, url, language } = await c.req.json<{ to: string; url: string; language: string }>()
  try {
    await sendPasswordResetEmail({ to, url, language }, c.env.RESEND_API_KEY ?? '')
    return c.json({ success: true, data: null })
  } catch (err) {
    console.error('[Email] Failed to send password reset email:', err)
    return c.json({ success: false, error: { code: 'EMAIL_FAILED', message: 'Email not sent' } }, 502)
  }
})

// Consistent with the merchant-facing players list: "identified" = has a
// name OR an email. Everyone else is an anonymous device fingerprint that
// spun once and closed the tab — we hide them from the admin views too so
// the "Players (N)" counter and preview table reflect real customers.
const identifiedPlayerFilter = or(isNotNull(players.name), isNotNull(players.email))!

function countIf(condition: SQL) {
  return sql<number>`(count(*) filter (where ${condition}))::int`
}

// Helper: get tier limits from DB, falling back to hardcoded defaults
// biome-ignore lint/suspicious/noExplicitAny: db type is complex
async function getDbTierLimits(db: any): Promise<Record<string, { monthlyPlays: number }>> {
  try {
    const result = await db
      .select()
      .from(platformSettings)
      .where(eq(platformSettings.key, 'tier_limits'))
      .limit(1)

    if (result.length > 0 && result[0]!.value) {
      return result[0]!.value as Record<string, { monthlyPlays: number }>
    }
  } catch {
    // fall through to defaults
  }
  return {
    free: { monthlyPlays: TIER_LIMITS.free.monthlyPlays },
    starter: { monthlyPlays: TIER_LIMITS.starter.monthlyPlays },
    pro: { monthlyPlays: TIER_LIMITS.pro.monthlyPlays === Infinity ? 999999 : TIER_LIMITS.pro.monthlyPlays },
    enterprise: { monthlyPlays: TIER_LIMITS.enterprise.monthlyPlays === Infinity ? 999999 : (TIER_LIMITS.enterprise.monthlyPlays as number) },
  }
}

// ---------------------------------------------------------------------------
// GET /stats — Platform-wide stats
// ---------------------------------------------------------------------------
adminRouter.get('/stats', async (c) => {
  try {
    const db = c.get('db')

    const now = new Date()
    const todayStart = new Date(now)
    todayStart.setUTCHours(0, 0, 0, 0)

    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    // Limited before the join: only 10 merchant names are looked up
    const recentPlays = db
      .select()
      .from(gamePlays)
      .orderBy(desc(gamePlays.playedAt))
      .limit(10)
      .as('recent_plays')

    const [
      merchantCounts,
      playerCounts,
      playCounts,
      couponCounts,
      topMerchantsResult,
      recentPlaysResult,
    ] = await db.batch([
      db
        .select({
          total: sql<number>`count(*)::int`,
          newThisWeek: countIf(gte(merchants.createdAt, oneWeekAgo)),
          disabled: countIf(eq(merchants.disabled, true)),
        })
        .from(merchants),
      db.select({ total: sql<number>`count(*)::int` }).from(players),
      db
        .select({
          today: countIf(gte(gamePlays.playedAt, todayStart)),
          week: countIf(gte(gamePlays.playedAt, oneWeekAgo)),
          month: sql<number>`count(*)::int`,
        })
        .from(gamePlays)
        .where(gte(gamePlays.playedAt, oneMonthAgo)),
      db
        .select({
          total: sql<number>`count(*)::int`,
          redeemed: countIf(eq(coupons.status, 'redeemed')),
        })
        .from(coupons),
      // Top 5 merchants by plays this week
      db
        .select({
          merchantId: gamePlays.merchantId,
          name: merchants.name,
          plays: sql<number>`count(*)::int`,
        })
        .from(gamePlays)
        .leftJoin(merchants, eq(gamePlays.merchantId, merchants.id))
        .where(gte(gamePlays.playedAt, oneWeekAgo))
        .groupBy(gamePlays.merchantId, merchants.name)
        .orderBy(desc(sql`count(*)`))
        .limit(5),
      // Recent 10 game plays across all merchants
      db
        .select({
          id: recentPlays.id,
          merchantId: recentPlays.merchantId,
          merchantName: merchants.name,
          result: recentPlays.result,
          playedAt: recentPlays.playedAt,
        })
        .from(recentPlays)
        .leftJoin(merchants, eq(recentPlays.merchantId, merchants.id))
        .orderBy(desc(recentPlays.playedAt)),
    ])

    const topMerchants = topMerchantsResult.map((r) => ({
      id: r.merchantId,
      name: r.name ?? 'Unknown',
      plays: r.plays,
    }))

    const recentActivity = recentPlaysResult.map((r) => ({
      id: r.id,
      merchantId: r.merchantId,
      merchantName: r.merchantName ?? 'Unknown',
      result: r.result,
      playedAt: r.playedAt.toISOString(),
    }))

    return c.json({
      success: true,
      data: {
        totalMerchants: merchantCounts[0]?.total ?? 0,
        totalPlayers: playerCounts[0]?.total ?? 0,
        gamesPlayedToday: playCounts[0]?.today ?? 0,
        gamesPlayedThisWeek: playCounts[0]?.week ?? 0,
        gamesPlayedThisMonth: playCounts[0]?.month ?? 0,
        totalCouponsGenerated: couponCounts[0]?.total ?? 0,
        totalCouponsRedeemed: couponCounts[0]?.redeemed ?? 0,
        revenue: 0,
        newMerchantsThisWeek: merchantCounts[0]?.newThisWeek ?? 0,
        disabledMerchants: merchantCounts[0]?.disabled ?? 0,
        topMerchants,
        recentActivity,
      },
    })
  } catch (err) {
    console.error('Error getting admin stats:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to get admin stats' } },
      500,
    )
  }
})

// ---------------------------------------------------------------------------
// GET /merchants — List all merchants with usage data
// ---------------------------------------------------------------------------
adminRouter.get('/merchants', async (c) => {
  try {
    const db = c.get('db')
    const search = c.req.query('search') ?? ''

    const [[merchantList, playCounts, playerCounts], tierLimits] = await Promise.all([
      db.batch([
        db
          .select({
            id: merchants.id,
            name: merchants.name,
            slug: merchants.slug,
            email: merchants.email,
            category: merchants.category,
            subscriptionTier: merchants.subscriptionTier,
            disabled: merchants.disabled,
            createdAt: merchants.createdAt,
          })
          .from(merchants)
          .where(search ? ilike(merchants.name, `%${search}%`) : undefined)
          .orderBy(desc(merchants.createdAt)),
        db
          .select({
            merchantId: gamePlays.merchantId,
            total: sql<number>`count(*)::int`,
            thisMonth: countIf(gte(gamePlays.playedAt, startOfMonth())),
          })
          .from(gamePlays)
          .groupBy(gamePlays.merchantId),
        db
          .select({
            merchantId: players.merchantId,
            count: sql<number>`count(*)::int`,
          })
          .from(players)
          .groupBy(players.merchantId),
      ]),
      getDbTierLimits(db),
    ])

    const playsMap = new Map(playCounts.map((r) => [r.merchantId, r]))
    const playersMap = new Map(playerCounts.map((r) => [r.merchantId, r.count]))

    const data = merchantList.map((m) => {
      const tier = m.subscriptionTier as string
      const tierConfig = tierLimits[tier] as { monthlyPlays: number } | undefined
      const monthlyLimit = tierConfig?.monthlyPlays ?? 200
      const playsThisMonth = playsMap.get(m.id)?.thisMonth ?? 0

      return {
        id: m.id,
        name: m.name,
        slug: m.slug,
        email: m.email,
        category: m.category,
        subscriptionTier: m.subscriptionTier,
        disabled: m.disabled,
        totalPlayers: playersMap.get(m.id) ?? 0,
        totalGamesPlayed: playsMap.get(m.id)?.total ?? 0,
        playsThisMonth,
        monthlyLimit: monthlyLimit >= 999999 ? null : monthlyLimit,
        createdAt: m.createdAt.toISOString(),
      }
    })

    return c.json({ success: true, data })
  } catch (err) {
    console.error('Error listing merchants for admin:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to list merchants' } },
      500,
    )
  }
})

// ---------------------------------------------------------------------------
// GET /merchants/:id — Merchant detail with all related data
// ---------------------------------------------------------------------------
adminRouter.get('/merchants/:id', async (c) => {
  try {
    const db = c.get('db')
    const id = c.req.param('id')

    const [
      [
        merchantResult,
        playsThisMonthResult,
        merchantGames,
        merchantCoupons,
        playerCountResult,
        merchantCtas,
        recentPlayersResult,
        gamePlayCounts,
      ],
      tierLimits,
    ] = await Promise.all([
      db.batch([
        db.select().from(merchants).where(eq(merchants.id, id)).limit(1),
        db
          .select({ count: sql<number>`count(*)::int` })
          .from(gamePlays)
          .where(and(eq(gamePlays.merchantId, id), gte(gamePlays.playedAt, startOfMonth()))),
        db
          .select()
          .from(games)
          .where(eq(games.merchantId, id))
          .orderBy(desc(games.createdAt)),
        db
          .select()
          .from(coupons)
          .where(eq(coupons.merchantId, id))
          .orderBy(desc(coupons.createdAt))
          .limit(50),
        db
          .select({ count: sql<number>`count(*)::int` })
          .from(players)
          .where(and(eq(players.merchantId, id), identifiedPlayerFilter)),
        db
          .select()
          .from(ctas)
          .where(eq(ctas.merchantId, id)),
        db
          .select()
          .from(players)
          .where(and(eq(players.merchantId, id), identifiedPlayerFilter))
          .orderBy(desc(players.lastSeenAt))
          .limit(20),
        // Play counts per game
        db
          .select({
            gameId: gamePlays.gameId,
            count: sql<number>`count(*)::int`,
          })
          .from(gamePlays)
          .where(eq(gamePlays.merchantId, id))
          .groupBy(gamePlays.gameId),
      ]),
      getDbTierLimits(db),
    ])

    if (merchantResult.length === 0) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Merchant not found' } },
        404,
      )
    }

    const merchant = merchantResult[0]!

    const tier = merchant.subscriptionTier as string
    const tierConfig = tierLimits[tier] as { monthlyPlays: number } | undefined
    const monthlyLimit = tierConfig?.monthlyPlays ?? 200

    const gamePlayMap = new Map(gamePlayCounts.map((r) => [r.gameId, r.count]))

    return c.json({
      success: true,
      data: {
        merchant: {
          id: merchant.id,
          name: merchant.name,
          slug: merchant.slug,
          email: merchant.email,
          category: merchant.category,
          phone: merchant.phone,
          subscriptionTier: merchant.subscriptionTier,
          disabled: merchant.disabled,
          createdAt: merchant.createdAt.toISOString(),
        },
        usage: {
          playsThisMonth: playsThisMonthResult[0]?.count ?? 0,
          monthlyLimit: monthlyLimit >= 999999 ? null : monthlyLimit,
          tier,
        },
        games: merchantGames.map((g) => ({
          id: g.id,
          name: g.name,
          type: g.type,
          status: g.status,
          playsCount: gamePlayMap.get(g.id) ?? 0,
          createdAt: g.createdAt.toISOString(),
        })),
        coupons: merchantCoupons.map((cp) => ({
          id: cp.id,
          code: cp.code,
          prizeName: cp.prizeName,
          status: cp.status,
          validUntil: cp.validUntil.toISOString(),
          createdAt: cp.createdAt.toISOString(),
        })),
        playerCount: playerCountResult[0]?.count ?? 0,
        recentPlayers: recentPlayersResult.map((p) => ({
          id: p.id,
          name: p.name,
          email: p.email,
          totalPlays: p.totalPlays,
          totalWins: p.totalWins,
          lastSeenAt: p.lastSeenAt.toISOString(),
        })),
        ctas: merchantCtas.map((ct) => ({
          id: ct.id,
          type: ct.type,
          enabled: ct.enabled,
          weight: ct.weight,
        })),
      },
    })
  } catch (err) {
    console.error('Error getting merchant detail:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to get merchant detail' } },
      500,
    )
  }
})

// ---------------------------------------------------------------------------
// PATCH /merchants/:id — Update tier, disable, etc.
// ---------------------------------------------------------------------------
adminRouter.patch('/merchants/:id', async (c) => {
  try {
    const db = c.get('db')
    const id = c.req.param('id')
    const body = await c.req.json<{
      subscriptionTier?: 'free' | 'starter' | 'pro' | 'enterprise'
      disabled?: boolean
    }>()

    const existing = await db.select().from(merchants).where(eq(merchants.id, id)).limit(1)
    if (existing.length === 0) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Merchant not found' } },
        404,
      )
    }

    const updates: Record<string, unknown> = {}
    if (body.subscriptionTier) updates.subscriptionTier = body.subscriptionTier
    if (typeof body.disabled === 'boolean') updates.disabled = body.disabled

    if (Object.keys(updates).length === 0) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'No fields to update' } },
        400,
      )
    }

    const result = await db
      .update(merchants)
      .set(updates)
      .where(eq(merchants.id, id))
      .returning()

    return c.json({ success: true, data: result[0] })
  } catch (err) {
    console.error('Error updating merchant:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update merchant' } },
      500,
    )
  }
})

// ---------------------------------------------------------------------------
// POST /merchants/:id/reset-plays — Reset monthly plays for a merchant
// ---------------------------------------------------------------------------
adminRouter.post('/merchants/:id/reset-plays', async (c) => {
  try {
    const db = c.get('db')
    const id = c.req.param('id')

    const existing = await db.select().from(merchants).where(eq(merchants.id, id)).limit(1)
    if (existing.length === 0) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Merchant not found' } },
        404,
      )
    }

    const deleted = await db
      .delete(gamePlays)
      .where(
        and(
          eq(gamePlays.merchantId, id),
          gte(gamePlays.playedAt, startOfMonth()),
        ),
      )
      .returning({ id: gamePlays.id })

    return c.json({
      success: true,
      data: { deletedCount: deleted.length },
    })
  } catch (err) {
    console.error('Error resetting plays:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to reset plays' } },
      500,
    )
  }
})

// ---------------------------------------------------------------------------
// DELETE /merchants/:id — Delete merchant and all cascading data
// ---------------------------------------------------------------------------
adminRouter.delete('/merchants/:id', async (c) => {
  try {
    const db = c.get('db')
    const id = c.req.param('id')

    const existing = await db.select().from(merchants).where(eq(merchants.id, id)).limit(1)
    if (existing.length === 0) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Merchant not found' } },
        404,
      )
    }

    // Delete in order to respect foreign keys:
    // game_plays -> coupons -> prizes -> games -> ctas -> players -> merchant
    const merchantGames = db.select({ id: games.id }).from(games).where(eq(games.merchantId, id))
    await db.batch([
      db.delete(gamePlays).where(eq(gamePlays.merchantId, id)),
      db.delete(coupons).where(eq(coupons.merchantId, id)),
      db.delete(prizes).where(inArray(prizes.gameId, merchantGames)),
      db.delete(games).where(eq(games.merchantId, id)),
      db.delete(ctas).where(eq(ctas.merchantId, id)),
      db.delete(players).where(eq(players.merchantId, id)),
      db.delete(merchants).where(eq(merchants.id, id)),
    ])

    return c.json({ success: true, data: { deleted: true } })
  } catch (err) {
    console.error('Error deleting merchant:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to delete merchant' } },
      500,
    )
  }
})

// ---------------------------------------------------------------------------
// GET /merchants/:id/games — All games for merchant
// ---------------------------------------------------------------------------
adminRouter.get('/merchants/:id/games', async (c) => {
  try {
    const db = c.get('db')
    const id = c.req.param('id')

    const merchantGames = await db
      .select()
      .from(games)
      .where(eq(games.merchantId, id))
      .orderBy(desc(games.createdAt))

    return c.json({ success: true, data: merchantGames })
  } catch (err) {
    console.error('Error getting merchant games:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to get merchant games' } },
      500,
    )
  }
})

// ---------------------------------------------------------------------------
// GET /merchants/:id/coupons — All coupons for merchant
// ---------------------------------------------------------------------------
adminRouter.get('/merchants/:id/coupons', async (c) => {
  try {
    const db = c.get('db')
    const id = c.req.param('id')

    const merchantCoupons = await db
      .select()
      .from(coupons)
      .where(eq(coupons.merchantId, id))
      .orderBy(desc(coupons.createdAt))
      .limit(100)

    return c.json({ success: true, data: merchantCoupons })
  } catch (err) {
    console.error('Error getting merchant coupons:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to get merchant coupons' } },
      500,
    )
  }
})

// ---------------------------------------------------------------------------
// GET /merchants/:id/players — All players for merchant
// ---------------------------------------------------------------------------
adminRouter.get('/merchants/:id/players', async (c) => {
  try {
    const db = c.get('db')
    const id = c.req.param('id')
    // Same filter as the rest of the admin surface — anonymous fingerprints
    // are excluded by default. Add ?includeAnonymous=1 to see them.
    const includeAnonymous = c.req.query('includeAnonymous') === '1'
    const whereExpr = includeAnonymous
      ? eq(players.merchantId, id)
      : and(eq(players.merchantId, id), identifiedPlayerFilter)!

    const merchantPlayers = await db
      .select()
      .from(players)
      .where(whereExpr)
      .orderBy(desc(players.lastSeenAt))
      .limit(100)

    return c.json({ success: true, data: merchantPlayers })
  } catch (err) {
    console.error('Error getting merchant players:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to get merchant players' } },
      500,
    )
  }
})

// ---------------------------------------------------------------------------
// GET /settings — All platform settings
// ---------------------------------------------------------------------------
adminRouter.get('/settings', async (c) => {
  try {
    const db = c.get('db')
    const settings = await db.select().from(platformSettings)
    return c.json({ success: true, data: settings })
  } catch (err) {
    console.error('Error getting settings:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to get settings' } },
      500,
    )
  }
})

// ---------------------------------------------------------------------------
// PATCH /settings/:key — Update a platform setting
// ---------------------------------------------------------------------------
adminRouter.patch('/settings/:key', async (c) => {
  try {
    const db = c.get('db')
    const key = c.req.param('key')
    const body = await c.req.json<{ value: unknown }>()

    if (body.value === undefined) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'value is required' } },
        400,
      )
    }

    // Upsert: insert or update
    const result = await db
      .insert(platformSettings)
      .values({ key, value: body.value, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: platformSettings.key,
        set: { value: body.value, updatedAt: new Date() },
      })
      .returning()

    return c.json({ success: true, data: result[0] })
  } catch (err) {
    console.error('Error updating setting:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update setting' } },
      500,
    )
  }
})

// ---------------------------------------------------------------------------
// GET /users?status=pending — list users awaiting activation
//
// Also joins the merchants table so the admin sees business name +
// category alongside each user (the sign-up form provisions the merchant
// even in the moderated state so admins have this context at review time).
// ---------------------------------------------------------------------------
adminRouter.get('/users', async (c) => {
  try {
    const db = c.get('db')
    const status = c.req.query('status')

    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        activationStatus: users.activationStatus,
        createdAt: users.createdAt,
        merchantId: users.merchantId,
        merchantName: merchants.name,
        merchantCategory: merchants.category,
        merchantSlug: merchants.slug,
      })
      .from(users)
      .leftJoin(merchants, eq(merchants.id, users.merchantId))
      .where(status ? eq(users.activationStatus, status) : sql`TRUE`)
      .orderBy(desc(users.createdAt))
      .limit(200)

    return c.json({ success: true, data: rows })
  } catch (err) {
    console.error('Error listing users:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to list users' } },
      500,
    )
  }
})

// ---------------------------------------------------------------------------
// POST /users/:id/activate — flip a pending user to active
// ---------------------------------------------------------------------------
adminRouter.post('/users/:id/activate', async (c) => {
  try {
    const db = c.get('db')
    const id = c.req.param('id')
    const [row] = await db
      .update(users)
      .set({ activationStatus: 'active', updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning({ id: users.id, activationStatus: users.activationStatus })

    if (!row) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'User not found' } },
        404,
      )
    }
    return c.json({ success: true, data: row })
  } catch (err) {
    console.error('Error activating user:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to activate user' } },
      500,
    )
  }
})

// ---------------------------------------------------------------------------
// GET /notifications/counts — feeds the admin topbar bell
//
// Counts are cheap: rows in a "review" state. When either count is > 0
// the bell shows a badge; the dropdown links to the matching admin page.
// ---------------------------------------------------------------------------
adminRouter.get('/notifications/counts', async (c) => {
  try {
    const db = c.get('db')
    const [pendingRow, newContactsRow] = await Promise.all([
      db
        .select({ n: sql<number>`count(*)::int` })
        .from(users)
        .where(eq(users.activationStatus, 'pending')),
      // contact_requests is created via raw SQL in the Next.js contact API
      // route, so it isn't in the drizzle schema. Raw query here.
      db.execute(sql`SELECT count(*)::int AS n FROM contact_requests WHERE status = 'new'`),
    ])

    const pendingUsers = pendingRow[0]?.n ?? 0
    const rawContacts = (newContactsRow as { rows?: Array<{ n?: number }> }).rows
    const newContacts = rawContacts?.[0]?.n ?? 0

    return c.json({
      success: true,
      data: {
        pendingUsers,
        newContacts,
        total: pendingUsers + newContacts,
      },
    })
  } catch (err) {
    console.error('Error getting notification counts:', err)
    // Fail-open: don't 500 the topbar — return zeros.
    return c.json({
      success: true,
      data: { pendingUsers: 0, newContacts: 0, total: 0 },
    })
  }
})
