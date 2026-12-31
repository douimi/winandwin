import { Hono } from 'hono'
import { eq, and, desc, sql, gte, or, isNull, type SQL } from 'drizzle-orm'
import { merchants, prizes, players, gamePlays, coupons, ctas } from '@winandwin/db/schema'
import {
  calculateCouponDates,
  determineGameOutcome,
  generateCouponCode,
  type PrizeConfig,
} from '../lib/game-engine'
import {
  activeGames,
  activeGamesWithPrizes,
  merchantIdBySlug,
  pickGame,
} from '../lib/active-game'
import { sendCouponEmail } from '../lib/email'
import { getMonthlyLimit, getTierLimits, startOfMonth } from '../lib/tier-limits'
import type { Database } from '@winandwin/db'
import type { AppEnv } from '../types'

export const playRouter = new Hono<AppEnv>()

// All play routes accept ?game=<id> to target one game of the merchant;
// without it they use the merchant's main game (see pickGame).
//
// Every query is an HTTP round trip to the database, and players are waiting:
// each route reads all it can in one batch, then checks the results in order.

/** Public input, stored as is and expanded by the stats queries: check its shape. */
function isActionList(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= 50 &&
    value.every((action) => typeof action === 'string' && action.length <= 50)
  )
}

/** The email given in the "leave your email" action; anything unusable is ignored. */
function givenEmail(value: unknown): string | null {
  const email = typeof value === 'string' ? value.trim() : ''
  return email.length <= 255 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null
}

/**
 * Actions with config.moment = 'after' are invitations shown once the game is
 * over (Google and Tripadvisor forbid rewarding reviews): they never stand
 * between the customer and the game.
 */
const isInvitation = (cta: { config: unknown }) =>
  (cta.config as { moment?: string } | null)?.moment === 'after'

/** Nothing left to ask this player. With no action at all, a shop is not set up yet. */
function nothingLeftToDo(enabled: { type: string; config: unknown }[], done: string[]): boolean {
  return enabled.length > 0 && enabled.every((cta) => isInvitation(cta) || done.includes(cta.type))
}

/** Plays of the current month, compared to the plan's monthly limit. */
function monthlyPlays(db: Database, merchantId: SQL) {
  return db
    .select({ count: sql<number>`count(*)::int` })
    .from(gamePlays)
    .where(and(eq(gamePlays.merchantId, merchantId), gte(gamePlays.playedAt, startOfMonth())))
}

/**
 * Players are identified by fingerprintId only.
 * hardwareId is recorded for fraud analytics but NOT used to match players:
 * it is built from coarse signals (screen, GPU, CPU, RAM, timezone, platform)
 * that are identical across all phones of the same model in the same region,
 * so matching on it falsely flagged brand-new phones as "already played".
 */
function playerByFingerprint(db: Database, merchantId: SQL, fingerprintId: string) {
  return db
    .select({ id: players.id, email: players.email })
    .from(players)
    .where(and(eq(players.merchantId, merchantId), eq(players.fingerprintId, fingerprintId)))
    .limit(1)
}

function enabledCtaTypes(db: Database, merchantId: SQL) {
  return db
    .select({ type: ctas.type, config: ctas.config })
    .from(ctas)
    .where(and(eq(ctas.merchantId, merchantId), eq(ctas.enabled, true)))
}

// GET /api/v1/play/:slug — Get game config for a merchant
playRouter.get('/:slug', async (c) => {
  try {
    const db = c.get('db')
    const slug = c.req.param('slug')

    const merchantId = merchantIdBySlug(slug)
    const gameId = c.req.query('game')

    const [[merchant, candidates, enabledCtas, monthlyPlaysResult], tierLimits] =
      await Promise.all([
        db.batch([
          db
            .select({
              name: merchants.name,
              language: merchants.language,
              showLogo: merchants.showLogo,
              showName: merchants.showName,
              logoUrl: merchants.logoUrl,
              description: merchants.description,
              category: merchants.category,
              primaryColor: merchants.primaryColor,
              secondaryColor: merchants.secondaryColor,
              backgroundUrl: merchants.backgroundUrl,
              cooldownHours: merchants.cooldownHours,
              ctaMode: merchants.ctaMode,
              atmosphere: merchants.atmosphere,
              customColor1: merchants.customColor1,
              customColor2: merchants.customColor2,
              customColor3: merchants.customColor3,
              disabled: merchants.disabled,
              subscriptionTier: merchants.subscriptionTier,
              defaultGameId: merchants.defaultGameId,
            })
            .from(merchants)
            .where(eq(merchants.slug, slug))
            .limit(1),
          activeGamesWithPrizes(db, merchantId, gameId),
          db
            .select({ type: ctas.type, weight: ctas.weight, config: ctas.config })
            .from(ctas)
            .where(and(eq(ctas.merchantId, merchantId), eq(ctas.enabled, true))),
          monthlyPlays(db, merchantId),
        ]),
        getTierLimits(db),
      ])

    if (merchant.length === 0) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Merchant not found' } },
        404,
      )
    }

    const merchantData = merchant[0]!

    if (merchantData.disabled) {
      return c.json({
        success: false,
        error: { code: 'MERCHANT_DISABLED', message: 'This game is currently unavailable.' },
      }, 403)
    }

    const activeGame = pickGame(candidates, merchantData.defaultGameId, gameId)

    if (!activeGame) {
      return c.json(
        { success: false, error: { code: 'NO_ACTIVE_GAME', message: 'No active game found' } },
        404,
      )
    }

    const gameBranding = activeGame.branding as Record<string, unknown> | null

    const monthlyLimitReached =
      (monthlyPlaysResult[0]?.count ?? 0) >=
      getMonthlyLimit(tierLimits, merchantData.subscriptionTier)

    // Short on purpose: it only absorbs reloads. A merchant who pauses or edits
    // a game expects customers to see it right away.
    c.header('Cache-Control', 'public, max-age=10')

    return c.json({
      success: true,
      data: {
        merchantName: merchantData.name,
        language: merchantData.language || 'en',
        showLogo: merchantData.showLogo !== false,
        showName: merchantData.showName !== false,
        monthlyLimitReached,
        merchantLogo: merchantData.logoUrl,
        merchantDescription: merchantData.description,
        merchantCategory: merchantData.category,
        game: {
          id: activeGame.id,
          type: activeGame.type,
          name: activeGame.name,
          description: activeGame.description || undefined,
          branding: {
            primaryColor: merchantData.primaryColor || (gameBranding?.primaryColor as string) || '#6366f1',
            secondaryColor: merchantData.secondaryColor || (gameBranding?.secondaryColor as string) || '#ec4899',
            backgroundUrl: merchantData.backgroundUrl || (gameBranding?.backgroundUrl as string) || null,
            logoUrl: (gameBranding?.logoUrl as string) || null,
          },
          prizes: activeGame.prizes.map((p) => ({
            id: p.id,
            name: p.name,
            emoji: p.emoji,
          })),
        },
        requiredActions: enabledCtas.filter((cta) => !isInvitation(cta)).map((cta) => ({
          type: cta.type,
          label: cta.type.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
          weight: cta.weight,
          config: cta.config,
        })),
        invitations: enabledCtas
          .filter(isInvitation)
          .map((cta) => ({ type: cta.type, config: cta.config })),
        cooldownHours: merchantData.cooldownHours || 24,
        ctaMode: merchantData.ctaMode || 'one_and_done',
        atmosphere: merchantData.atmosphere || 'joyful',
        customColors: (merchantData.atmosphere === 'custom') ? {
          c1: merchantData.customColor1 || '#6366f1',
          c2: merchantData.customColor2 || '#ec4899',
          c3: merchantData.customColor3 || '#f59e0b',
        } : undefined,
        minActionsRequired: 1,
      },
    })
  } catch (err) {
    console.error('Error getting game config:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to load game' } },
      500,
    )
  }
})

// GET /api/v1/play/:slug/state — Get player state for a merchant
playRouter.get('/:slug/state', async (c) => {
  try {
    const db = c.get('db')
    const slug = c.req.param('slug')
    const fingerprintId = c.req.query('fingerprintId')

    if (!fingerprintId) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'fingerprintId is required' } },
        400,
      )
    }

    const merchantId = merchantIdBySlug(slug)
    const gameId = c.req.query('game')

    const [merchantResult, candidates, playerResult, enabledCtas] = await db.batch([
      db
        .select({
          id: merchants.id,
          defaultGameId: merchants.defaultGameId,
          cooldownHours: merchants.cooldownHours,
          winPeriodDays: merchants.winPeriodDays,
          maxWinsPerPeriod: merchants.maxWinsPerPeriod,
          ctaMode: merchants.ctaMode,
        })
        .from(merchants)
        .where(eq(merchants.slug, slug))
        .limit(1),
      activeGames(db, merchantId, gameId),
      playerByFingerprint(db, merchantId, fingerprintId),
      enabledCtaTypes(db, merchantId),
    ])

    if (merchantResult.length === 0) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Merchant not found' } },
        404,
      )
    }

    const merchantData = merchantResult[0]!

    const activeGame = pickGame(candidates, merchantData.defaultGameId, gameId)

    if (!activeGame) {
      return c.json(
        { success: false, error: { code: 'NO_ACTIVE_GAME', message: 'No active game found' } },
        404,
      )
    }


    if (playerResult.length === 0) {
      const maxPlaysPerDay = activeGame.frequencyLimit?.maxPlaysPerDay ?? 1
      return c.json({
        success: true,
        data: {
          playerId: null,
          completedActionsToday: [],
          completedActionsEver: [],
          playsToday: 0,
          maxPlaysPerDay,
          canPlay: true,
          lastPlayResult: null,
          lastCoupon: null,
          allCtasCompleted: false,
        },
      })
    }

    const playerData = playerResult[0]!
    const maxPlaysPerDay = activeGame.frequencyLimit?.maxPlaysPerDay ?? 1
    const cooldownHours = merchantData.cooldownHours || 24
    const cooldownMs = cooldownHours * 60 * 60 * 1000
    const cooldownStart = new Date(Date.now() - cooldownMs)

    const winPeriodDays = merchantData.winPeriodDays || 7
    const winPeriodStart = new Date(Date.now() - winPeriodDays * 24 * 60 * 60 * 1000)

    const [recentPlays, allPlays, winsInPeriodResult, couponResult] = await db.batch([
      // Plays within the cooldown period (replaces "today" check)
      db
        .select({
          result: gamePlays.result,
          prizeId: gamePlays.prizeId,
          completedActions: gamePlays.completedActions,
          playedAt: gamePlays.playedAt,
        })
        .from(gamePlays)
        .where(
          and(
            eq(gamePlays.gameId, activeGame.id),
            eq(gamePlays.playerId, playerData.id),
            gte(gamePlays.playedAt, cooldownStart),
          ),
        ),
      // ALL plays ever, to get every action ever completed
      db
        .select({ completedActions: gamePlays.completedActions })
        .from(gamePlays)
        .where(eq(gamePlays.playerId, playerData.id)),
      // Max wins per period
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(gamePlays)
        .where(
          and(
            eq(gamePlays.playerId, playerData.id),
            eq(gamePlays.merchantId, merchantData.id),
            eq(gamePlays.result, 'win'),
            gte(gamePlays.playedAt, winPeriodStart),
          ),
        ),
      // Coupon of the current period, shown when the last play is a win
      db
        .select({
          code: coupons.code,
          validFrom: coupons.validFrom,
          validUntil: coupons.validUntil,
          redemptionConditions: coupons.redemptionConditions,
        })
        .from(coupons)
        .where(
          and(
            eq(coupons.playerId, playerData.id),
            eq(coupons.gameId, activeGame.id),
            gte(coupons.createdAt, cooldownStart),
          ),
        )
        .limit(1),
    ])
    const winsInPeriod = winsInPeriodResult[0]?.count ?? 0
    const maxWinsReached = winsInPeriod >= (merchantData.maxWinsPerPeriod || 5)

    const playsInCooldown = recentPlays.length

    // New replay logic: check if player has won in the cooldown period
    const hasWonInCooldown = recentPlays.some((p) => p.result === 'win')

    // Extract actions completed in cooldown period
    const completedActionsToday: string[] = []
    for (const play of recentPlays) {
      const actions = play.completedActions as string[] | null
      if (actions) {
        for (const action of actions) {
          if (!completedActionsToday.includes(action)) {
            completedActionsToday.push(action)
          }
        }
      }
    }

    // Extract ALL actions ever completed (for preventing repeat actions)
    const completedActionsEver: string[] = []
    for (const play of allPlays) {
      const actions = play.completedActions as string[] | null
      if (actions) {
        for (const action of actions) {
          if (!completedActionsEver.includes(action)) {
            completedActionsEver.push(action)
          }
        }
      }
    }

    // Check if all CTAs have been completed ever (must be after completedActionsEver is populated)
    const allCtasCompleted = nothingLeftToDo(enabledCtas, completedActionsEver)

    // canPlay depends on ctaMode
    const ctaMode = merchantData.ctaMode || 'one_and_done'
    let canPlay: boolean
    if (ctaMode === 'one_and_done') {
      canPlay = playsInCooldown === 0 && !maxWinsReached
    } else {
      // Another action gives another play right away; once all are done, the
      // player comes back after the cooldown
      canPlay = !hasWonInCooldown && !(allCtasCompleted && playsInCooldown > 0) && !maxWinsReached
    }

    // Calculate next play time
    let nextPlayAt: string | null = null
    if (recentPlays.length > 0 && !canPlay) {
      const sorted = [...recentPlays].sort(
        (a, b) => new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime(),
      )
      const lastPlayTime = new Date(sorted[0]!.playedAt).getTime()
      nextPlayAt = new Date(lastPlayTime + cooldownMs).toISOString()
    }

    // Determine last play result
    let lastPlayResult: 'win' | 'lose' | null = null
    let lastCoupon: { code: string; validFrom: string; validUntil: string; redemptionConditions: string[] } | null = null

    if (recentPlays.length > 0) {
      const sorted = recentPlays.sort(
        (a, b) => new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime(),
      )
      const lastPlay = sorted[0]!
      lastPlayResult = lastPlay.result

      if (lastPlayResult === 'win' && lastPlay.prizeId) {
        if (couponResult.length > 0) {
          const couponData = couponResult[0]!
          lastCoupon = {
            code: couponData.code,
            validFrom: couponData.validFrom.toISOString(),
            validUntil: couponData.validUntil.toISOString(),
            redemptionConditions: (couponData.redemptionConditions as string[] | null) ?? [],
          }
        }
      }
    }

    return c.json({
      success: true,
      data: {
        playerId: playerData.id,
        completedActionsToday,
        completedActionsEver,
        playsToday: playsInCooldown,
        maxPlaysPerDay,
        canPlay,
        lastPlayResult,
        lastCoupon,
        nextPlayAt,
        maxWinsReached,
        cooldownHours,
        allCtasCompleted,
        hasWonInCooldown,
        playerHasEmail: !!playerData.email,
      },
    })
  } catch (err) {
    console.error('Error getting player state:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to get player state' } },
      500,
    )
  }
})

// POST /api/v1/play/:slug/spin — Play the game
playRouter.post('/:slug/spin', async (c) => {
  try {
    const db = c.get('db')
    const slug = c.req.param('slug')

    const merchantId = merchantIdBySlug(slug)
    const gameId = c.req.query('game')

    // A malformed body is only reported after the merchant, limit and game checks
    const body = await c.req
      .json<{
        fingerprintId: string
        hardwareId?: string
        completedActions: string[]
        email?: string
      }>()
      .catch(() => null)

    // Step a: Read everything that only depends on the request
    const [
      [merchantResult, monthlyPlaysResult, candidates, player, enabledCtas],
      dynamicTierLimits,
    ] = await Promise.all([
      db.batch([
        db
          .select({
            id: merchants.id,
            subscriptionTier: merchants.subscriptionTier,
            defaultGameId: merchants.defaultGameId,
            cooldownHours: merchants.cooldownHours,
            winPeriodDays: merchants.winPeriodDays,
            maxWinsPerPeriod: merchants.maxWinsPerPeriod,
            ctaMode: merchants.ctaMode,
          })
          .from(merchants)
          .where(eq(merchants.slug, slug))
          .limit(1),
        monthlyPlays(db, merchantId),
        activeGamesWithPrizes(db, merchantId, gameId),
        playerByFingerprint(db, merchantId, body?.fingerprintId ?? ''),
        enabledCtaTypes(db, merchantId),
      ]),
      getTierLimits(db),
    ])

    if (merchantResult.length === 0) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Merchant not found' } },
        404,
      )
    }

    const merchantData = merchantResult[0]!

    // Freemium limit check: count plays this month for the merchant
    const tier = merchantData.subscriptionTier
    const monthlyLimit = getMonthlyLimit(dynamicTierLimits, tier)

    if (monthlyLimit !== Number.POSITIVE_INFINITY) {
      const playsThisMonth = monthlyPlaysResult[0]?.count ?? 0

      if (playsThisMonth >= monthlyLimit) {
        return c.json(
          {
            success: false,
            error: {
              code: 'MONTHLY_LIMIT_REACHED',
              message: 'Monthly play limit reached. Upgrade your plan for more plays.',
              details: {
                playsThisMonth,
                monthlyLimit,
                tier,
              },
            },
          },
          429,
        )
      }
    }

    // Step b: Get active game with prizes
    const activeGame = pickGame(candidates, merchantData.defaultGameId, gameId)

    if (!activeGame) {
      return c.json(
        { success: false, error: { code: 'NO_ACTIVE_GAME', message: 'No active game found' } },
        404,
      )
    }

    if (body === null) throw new Error('Invalid JSON body')

    // Validate at least one action completed
    const actionsRequired = () =>
      c.json(
        {
          success: false,
          error: { code: 'ACTIONS_REQUIRED', message: 'Complete at least one action to play' },
        },
        400,
      )
    // Only a player with nothing left to do may play without one. For a
    // returning player it depends on their history, checked below.
    const playsWithoutAction =
      Array.isArray(body.completedActions) &&
      body.completedActions.length === 0 &&
      (!!player[0] || nothingLeftToDo(enabledCtas, []))
    if (!playsWithoutAction && !isActionList(body.completedActions)) return actionsRequired()

    if (!body.fingerprintId) {
      return c.json(
        {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'fingerprintId is required' },
        },
        400,
      )
    }

    // Step d: Check frequency limits — new replay logic
    // Skips cooldowns, so it must never be enabled on the live API
    const isTestMode =
      c.env.ALLOW_TEST_MODE === 'true' && c.req.query('testmode') === 'unlimited'
    const cooldownHours = merchantData.cooldownHours || 24
    const cooldownMs = cooldownHours * 60 * 60 * 1000
    const cooldownStart = new Date(Date.now() - cooldownMs)

    const todayStart = new Date()
    todayStart.setUTCHours(0, 0, 0, 0)

    // Create the player on their first play, otherwise refresh lastSeenAt (and
    // hardwareId if provided)
    const playerId = player[0]?.id ?? crypto.randomUUID()
    // Kept even if they lose; never replaces the address of a known player
    const email = player[0]?.email ? null : givenEmail(body.email)
    const savePlayer = player[0]
      ? db
          .update(players)
          .set({
            lastSeenAt: new Date(),
            ...(body.hardwareId && { hardwareId: body.hardwareId }),
            ...(email && { email }),
          })
          .where(eq(players.id, playerId))
      : db.insert(players).values({
          id: playerId,
          merchantId: merchantData.id,
          fingerprintId: body.fingerprintId,
          hardwareId: body.hardwareId,
          email,
        })

    const winPeriodStart = new Date(
      Date.now() - (merchantData.winPeriodDays || 7) * 24 * 60 * 60 * 1000,
    )

    const [, recentPlays, allPlaysForActions, todayWinsPerPrize, winsInPeriod] = await db.batch([
      savePlayer,
      // Recent plays in cooldown period
      db
        .select({ result: gamePlays.result })
        .from(gamePlays)
        .where(
          and(
            eq(gamePlays.gameId, activeGame.id),
            eq(gamePlays.playerId, playerId),
            gte(gamePlays.playedAt, cooldownStart),
          ),
        ),
      // ALL actions ever completed by this player
      db
        .select({ completedActions: gamePlays.completedActions })
        .from(gamePlays)
        .where(eq(gamePlays.playerId, playerId)),
      // Today's wins per prize, for the game engine
      db
        .select({ prizeId: gamePlays.prizeId, count: sql<number>`count(*)::int` })
        .from(gamePlays)
        .where(
          and(
            eq(gamePlays.gameId, activeGame.id),
            eq(gamePlays.result, 'win'),
            gte(gamePlays.playedAt, todayStart),
          ),
        )
        .groupBy(gamePlays.prizeId),
      // Wins of this player over the merchant's win period, all games included
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(gamePlays)
        .where(
          and(
            eq(gamePlays.playerId, playerId),
            eq(gamePlays.result, 'win'),
            gte(gamePlays.playedAt, winPeriodStart),
          ),
        ),
    ])

    // Check if player has already WON in the cooldown period
    const hasWonInCooldown = recentPlays.some((p) => p.result === 'win')


    const completedActionsEver: string[] = []
    for (const play of allPlaysForActions) {
      const actions = play.completedActions as string[] | null
      if (actions) {
        for (const action of actions) {
          if (!completedActionsEver.includes(action)) {
            completedActionsEver.push(action)
          }
        }
      }
    }

    const allCtasCompleted = nothingLeftToDo(enabledCtas, completedActionsEver)

    if (playsWithoutAction && !allCtasCompleted) return actionsRequired()

    if (!isTestMode) {
      const ctaMode = merchantData.ctaMode || 'one_and_done'

      // Block if player already WON in this cooldown period
      if (hasWonInCooldown) {
        return c.json(
          {
            success: false,
            error: { code: 'ALREADY_WON', message: 'You already won in this period! Come back later.' },
          },
          429,
        )
      }

      // In "one_and_done" mode: block if player has already played in cooldown period (any result)
      if (ctaMode === 'one_and_done' && recentPlays.length > 0) {
        return c.json(
          {
            success: false,
            error: { code: 'COOLDOWN_ACTIVE', message: 'You have already played. Come back later!' },
          },
          429,
        )
      }

      // Block if the player reached the merchant's limit of wins per period
      if ((winsInPeriod[0]?.count ?? 0) >= (merchantData.maxWinsPerPeriod || 5)) {
        return c.json(
          {
            success: false,
            error: { code: 'MAX_WINS_REACHED', message: 'You reached the limit of wins. Come back later!' },
          },
          429,
        )
      }

      // In "replay_with_ctas" mode: once all CTAs are done, one play per cooldown
      if (ctaMode === 'replay_with_ctas' && allCtasCompleted && recentPlays.length > 0) {
        return c.json(
          {
            success: false,
            error: { code: 'ALL_CTAS_COMPLETED', message: 'You have completed all actions. Come back later!' },
          },
          429,
        )
      }
    }

    // Step e: Today's wins per prize
    const todayWonMap = new Map<string, number>()
    for (const row of todayWinsPerPrize) {
      if (row.prizeId) {
        todayWonMap.set(row.prizeId, row.count)
      }
    }

    // Build prize configs for game engine
    const prizeConfigs: PrizeConfig[] = activeGame.prizes.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description ?? undefined,
      emoji: p.emoji ?? undefined,
      winRate: p.winRate,
      maxTotal: p.maxTotal ?? undefined,
      maxPerDay: p.maxPerDay ?? undefined,
      totalWon: p.totalWon,
      todayWon: todayWonMap.get(p.id) ?? 0,
      couponValidityDays: p.couponValidityDays,
      couponActivationDelayHours: p.couponActivationDelayHours,
      redemptionConditions: (p.redemptionConditions as string[] | null) ?? [],
    }))

    // Run game engine
    const result = determineGameOutcome(Number(activeGame.globalWinRate), prizeConfigs)

    // Step f & g: Handle result
    if (result.outcome === 'win' && result.prize) {
      // ── Race-safe maxTotal enforcement ──────────────────────────────────
      // The game engine already checked totalWon < maxTotal in memory, but
      // two concurrent spins can both pass the in-memory check, both award,
      // and produce totalWon > maxTotal. We re-check inside an atomic
      // conditional UPDATE: only increment if the prize still has capacity.
      // If 0 rows updated, another spin took the last unit — fall through
      // to the lose branch for this play.
      const incremented = await db
        .update(prizes)
        .set({ totalWon: sql`${prizes.totalWon} + 1` })
        .where(
          and(
            eq(prizes.id, result.prize.id),
            or(
              isNull(prizes.maxTotal),
              sql`${prizes.totalWon} < ${prizes.maxTotal}`,
            ),
          ),
        )
        .returning({ id: prizes.id })

      if (incremented.length === 0) {
        console.warn(
          `[race] prize ${result.prize.id} (${result.prize.name}) hit maxTotal mid-spin; downgrading this play to lose`,
        )
        // Fall through — record this as a lose play below.
      } else {
        // Win confirmed. Record the gamePlay + update player stats.
        // We DO NOT create the coupon here — it's created at /register so
        // every coupon row carries a real player name + email. The win is
        // still durably recorded in gamePlays so the limit accounting stays
        // correct even if the player never finishes registration.
        const gamePlayInsert = db.insert(gamePlays).values({
          gameId: activeGame.id,
          merchantId: merchantData.id,
          playerId,
          result: 'win',
          prizeId: result.prize.id,
          completedActions: body.completedActions,
        })

        // Points: +1 for play, +2 per completed action, +5 for win
        const actionPoints = (body.completedActions?.length ?? 0) * 2
        const winPoints = 1 + actionPoints + 5

        const playerUpdate = db
          .update(players)
          .set({
            totalPlays: sql`${players.totalPlays} + 1`,
            totalWins: sql`${players.totalWins} + 1`,
            points: sql`${players.points} + ${winPoints}`,
            lastSeenAt: new Date(),
          })
          .where(eq(players.id, playerId))

        await db.batch([gamePlayInsert, playerUpdate])

        // No coupon in the spin response. The UI shows the prize banner +
        // routes to the register screen; /register returns the coupon code.
        return c.json({
          success: true,
          data: {
            outcome: 'win',
            prize: {
              name: result.prize.name,
              description: result.prize.description,
              emoji: result.prize.emoji,
              redemptionConditions: result.prize.redemptionConditions,
            },
          },
        })
      }
    }

    // Lose outcome — record play and update player stats
    // Points: +1 for play, +2 per completed action
    const loseActionPoints = (body.completedActions?.length ?? 0) * 2
    const losePoints = 1 + loseActionPoints

    const gamePlayInsert = db.insert(gamePlays).values({
      gameId: activeGame.id,
      merchantId: merchantData.id,
      playerId,
      result: 'lose',
      completedActions: body.completedActions,
    })

    const playerUpdate = db
      .update(players)
      .set({
        totalPlays: sql`${players.totalPlays} + 1`,
        points: sql`${players.points} + ${losePoints}`,
        lastSeenAt: new Date(),
      })
      .where(eq(players.id, playerId))

    await db.batch([gamePlayInsert, playerUpdate])

    return c.json({
      success: true,
      data: {
        outcome: 'lose',
        message: 'Better luck next time! Come back tomorrow for another chance.',
      },
    })
  } catch (err) {
    console.error('Error playing game:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to play game' } },
      500,
    )
  }
})

// POST /api/v1/play/:slug/register — Register player name/email and send coupon email
playRouter.post('/:slug/register', async (c) => {
  try {
    const db = c.get('db')
    const slug = c.req.param('slug')

    const body = await c.req.json<{
      fingerprintId: string
      hardwareId?: string
      name: string
      email: string
    }>()

    if (!body.fingerprintId || !body.name || !body.email) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'fingerprintId, name, and email are required' } },
        400,
      )
    }

    const [merchantResult, playerResult] = await db.batch([
      db
        .select({
          id: merchants.id,
          name: merchants.name,
          language: merchants.language,
          timezone: merchants.timezone,
        })
        .from(merchants)
        .where(eq(merchants.slug, slug))
        .limit(1),
      playerByFingerprint(db, merchantIdBySlug(slug), body.fingerprintId),
    ])

    if (merchantResult.length === 0) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Merchant not found' } },
        404,
      )
    }

    const merchantData = merchantResult[0]!

    if (playerResult.length === 0) {
      // A winner whose fingerprint changed between /spin and /register lands
      // here and never gets their coupon email.
      console.warn('[Register] Player not found for fingerprint on', slug)
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Player not found' } },
        404,
      )
    }

    const playerData = playerResult[0]!

    // ── Coupon (created lazily, only when the player actually registers) ──
    // 1. Find the player's most recent winning play, with its prize.
    // 2. If a coupon already exists newer than that play, reuse it (idempotent
    //    on re-submits / repeated registrations).
    // 3. Otherwise mint a fresh coupon.
    const [, recentWin, existingCoupon] = await db.batch([
      // Saved before the coupon is minted, so even if that hits a problem the
      // player record is correctly identified.
      db
        .update(players)
        .set({ name: body.name, email: body.email, lastSeenAt: new Date() })
        .where(eq(players.id, playerData.id)),
      db
        .select({ gameId: gamePlays.gameId, playedAt: gamePlays.playedAt, prize: prizes })
        .from(gamePlays)
        .leftJoin(prizes, eq(gamePlays.prizeId, prizes.id))
        .where(and(eq(gamePlays.playerId, playerData.id), eq(gamePlays.result, 'win')))
        .orderBy(desc(gamePlays.playedAt))
        .limit(1),
      db
        .select()
        .from(coupons)
        .where(eq(coupons.playerId, playerData.id))
        .orderBy(desc(coupons.createdAt))
        .limit(1),
    ])

    let couponRow: typeof existingCoupon[number] | null = null

    if (recentWin.length > 0) {
      const winPlay = recentWin[0]!
      // A coupon already linked to this win? Reuse it.
      if (
        existingCoupon.length > 0 &&
        existingCoupon[0]!.createdAt.getTime() >= winPlay.playedAt.getTime()
      ) {
        couponRow = existingCoupon[0]!
      } else if (winPlay.prize) {
        // No coupon yet for this win — mint one now.
        const prize = winPlay.prize
        const { validFrom, validUntil } = calculateCouponDates(
          prize.couponActivationDelayHours,
          prize.couponValidityDays,
        )

        const inserted = await db
          .insert(coupons)
          .values({
            merchantId: merchantData.id,
            gameId: winPlay.gameId,
            prizeId: prize.id,
            playerId: playerData.id,
            code: generateCouponCode(),
            prizeName: prize.name,
            prizeDescription: prize.description,
            redemptionConditions: (prize.redemptionConditions as string[] | null) ?? [],
            validFrom,
            validUntil,
          })
          .returning()

        couponRow = inserted[0] ?? null
      }
    }

    let emailSent = false

    if (couponRow) {
      const apiKey = c.env.RESEND_API_KEY ?? ''
      try {
        await sendCouponEmail(
          {
            to: body.email,
            playerName: body.name,
            merchantName: merchantData.name,
            prizeName: couponRow.prizeName,
            couponCode: couponRow.code,
            language: merchantData.language,
            timezone: merchantData.timezone,
            validFrom: couponRow.validFrom,
            validUntil: couponRow.validUntil,
            redemptionConditions: (couponRow.redemptionConditions as string[] | null) ?? [],
          },
          apiKey,
        )
        emailSent = true
      } catch (err) {
        // Email is best-effort — the coupon is still in the DB — but log it,
        // otherwise a broken Resend key/domain/quota goes unnoticed.
        console.error('[Email] Failed to send coupon email:', err)
      }
    } else {
      console.warn('[Register] No coupon to email for player', playerData.id, {
        hasRecentWin: recentWin.length > 0,
      })
    }

    return c.json({
      success: true,
      data: {
        emailSent,
        // Coupon + prize snapshot so the UI can render the win screen even
        // for the "I closed the tab and came back" case where /spin's prize
        // info is no longer in memory.
        prize: couponRow
          ? {
              name: couponRow.prizeName,
              description: couponRow.prizeDescription ?? undefined,
              redemptionConditions: (couponRow.redemptionConditions as string[] | null) ?? [],
            }
          : null,
        coupon: couponRow
          ? {
              code: couponRow.code,
              validFrom: couponRow.validFrom.toISOString(),
              validUntil: couponRow.validUntil.toISOString(),
              redemptionConditions: (couponRow.redemptionConditions as string[] | null) ?? [],
            }
          : null,
      },
    })
  } catch (err) {
    console.error('Error registering player:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to register' } },
      500,
    )
  }
})

// GET /api/v1/play/coupon/:code — Verify a coupon
playRouter.get('/coupon/:code', async (c) => {
  try {
    const db = c.get('db')
    const code = c.req.param('code')

    const coupon = await db
      .select()
      .from(coupons)
      .where(eq(coupons.code, code))
      .limit(1)

    if (coupon.length === 0) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Coupon not found' } },
        404,
      )
    }

    const couponData = coupon[0]!

    return c.json({
      success: true,
      data: {
        code: couponData.code,
        status: couponData.status,
        prizeName: couponData.prizeName,
        prizeDescription: couponData.prizeDescription,
        redemptionConditions: (couponData.redemptionConditions as string[] | null) ?? [],
        validFrom: couponData.validFrom.toISOString(),
        validUntil: couponData.validUntil.toISOString(),
        redeemedAt: couponData.redeemedAt?.toISOString() ?? null,
      },
    })
  } catch (err) {
    console.error('Error verifying coupon:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to verify coupon' } },
      500,
    )
  }
})
