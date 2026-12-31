import { Hono } from 'hono'
import { eq, and, sql } from 'drizzle-orm'
import { games, gamePlays, prizes, merchants } from '@winandwin/db/schema'
import { createGameSchema, addPrizeSchema } from '@winandwin/shared/validators'
import { activeGames, pickMainGame, PRIZE_ORDER } from '../lib/active-game'
import { getTierLimits } from '../lib/tier-limits'
import { ownedBy } from '../middleware/merchant-auth'
import type { AppEnv } from '../types'

export const gamesRouter = new Hono<AppEnv>()

gamesRouter.use(
  '/:id/*',
  ownedBy(async (db, id) => {
    const rows = await db
      .select({ merchantId: games.merchantId })
      .from(games)
      .where(eq(games.id, id))
      .limit(1)
    return rows[0]?.merchantId
  }),
)

// GET / — List the merchant's games
gamesRouter.get('/', async (c) => {
  try {
    const db = c.get('db')
    const merchantId = c.get('merchantId')!

    const [gameList, merchant, playCounts] = await db.batch([
      db.query.games.findMany({
        columns: { id: true, name: true, type: true, status: true, createdAt: true },
        where: eq(games.merchantId, merchantId),
        with: { prizes: { columns: { id: true } } },
        orderBy: (games, { desc }) => [desc(games.createdAt), desc(games.id)],
      }),
      db
        .select({ defaultGameId: merchants.defaultGameId })
        .from(merchants)
        .where(eq(merchants.id, merchantId))
        .limit(1),
      db
        .select({
          gameId: gamePlays.gameId,
          plays: sql<number>`count(*)::int`,
          wins: sql<number>`(count(*) filter (where ${eq(gamePlays.result, 'win')}))::int`,
        })
        .from(gamePlays)
        .where(eq(gamePlays.merchantId, merchantId))
        .groupBy(gamePlays.gameId),
    ])

    // Flag the game currently served on the merchant's main URL
    const activeOldestFirst = gameList.filter((g) => g.status === 'active').reverse()
    const mainGameId = pickMainGame(activeOldestFirst, merchant[0]?.defaultGameId ?? null)?.id

    const countsByGame = new Map(playCounts.map((row) => [row.gameId, row]))

    // Flatten for list view: return prize count instead of full prize objects
    const data = gameList.map((game) => ({
      id: game.id,
      name: game.name,
      type: game.type,
      status: game.status,
      totalPlays: countsByGame.get(game.id)?.plays ?? 0,
      totalWins: countsByGame.get(game.id)?.wins ?? 0,
      prizes: game.prizes.length,
      isMain: game.id === mainGameId,
      createdAt: game.createdAt,
    }))

    return c.json({ success: true, data })
  } catch (err) {
    console.error('Error listing games:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to list games' } },
      500,
    )
  }
})

// GET /:id — Get single game with prizes
gamesRouter.get('/:id', async (c) => {
  try {
    const db = c.get('db')
    const id = c.req.param('id')

    const game = await db.query.games.findFirst({
      where: eq(games.id, id),
      with: { prizes: { orderBy: PRIZE_ORDER } },
    })

    if (!game) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Game not found' } },
        404,
      )
    }

    return c.json({ success: true, data: game })
  } catch (err) {
    console.error('Error getting game:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to get game' } },
      500,
    )
  }
})

// POST / — Create game + prizes in a transaction
gamesRouter.post('/', async (c) => {
  try {
    const db = c.get('db')
    const body = await c.req.json()

    const parsed = createGameSchema.safeParse(body)
    if (!parsed.success) {
      return c.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid input',
            details: parsed.error.flatten(),
          },
        },
        400,
      )
    }

    const merchantId = c.get('merchantId')!

    const { type, name, config } = parsed.data

    // Tier limit: check maxGames
    const [[merchantResult, gameCountResult], tierLimits] = await Promise.all([
      db.batch([
        db
          .select({ subscriptionTier: merchants.subscriptionTier })
          .from(merchants)
          .where(eq(merchants.id, merchantId))
          .limit(1),
        db
          .select({ count: sql<number>`count(*)::int` })
          .from(games)
          .where(eq(games.merchantId, merchantId)),
      ]),
      getTierLimits(db),
    ])

    if (merchantResult.length > 0) {
      const tier = merchantResult[0]!.subscriptionTier as keyof typeof tierLimits
      const limits = tierLimits[tier] as Record<string, unknown> | undefined
      const maxGames = (limits?.maxGames as number) ?? 999

      const gameCount = gameCountResult[0]?.count ?? 0
      if (gameCount >= maxGames) {
        return c.json(
          {
            success: false,
            error: {
              code: 'TIER_LIMIT',
              message: `Your plan allows ${maxGames} active game${maxGames !== 1 ? 's' : ''}. Upgrade to create more.`,
            },
          },
          403,
        )
      }

      // Tier limit: check maxPrizes
      const maxPrizes = (limits?.maxPrizes as number) ?? 999
      if (config.prizes.length > maxPrizes) {
        return c.json(
          {
            success: false,
            error: {
              code: 'TIER_LIMIT',
              message: `Your plan allows ${maxPrizes} prize${maxPrizes !== 1 ? 's' : ''} per game.`,
            },
          },
          403,
        )
      }
    }

    // Use batch to insert game + prizes (neon-http doesn't support interactive transactions)
    const gameId = crypto.randomUUID()

    const gameInsert = db.insert(games).values({
      id: gameId,
      merchantId,
      type,
      name,
      description: body.description ?? null,
      globalWinRate: String(config.globalWinRate),
      scheduling: config.scheduling,
      frequencyLimit: config.frequencyLimit,
      branding: config.branding,
    }).returning()

    const prizeInsert = db.insert(prizes).values(
      config.prizes.map((p) => ({
        gameId,
        name: p.name,
        description: p.description,
        emoji: p.emoji,
        winRate: p.winRate,
        maxTotal: p.maxTotal,
        maxPerDay: p.maxPerDay,
        couponValidityDays: p.couponValidityDays,
        couponActivationDelayHours: p.couponActivationDelayHours,
        redemptionConditions: p.redemptionConditions ?? [],
      })),
    ).returning()

    const [createdGames, createdPrizes] = await db.batch([gameInsert, prizeInsert])

    return c.json(
      { success: true, data: { ...createdGames[0], prizes: createdPrizes } },
      201,
    )
  } catch (err) {
    console.error('Error creating game:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create game' } },
      500,
    )
  }
})

// PATCH /:id — Update game status/config
gamesRouter.patch('/:id', async (c) => {
  try {
    const db = c.get('db')
    const id = c.req.param('id')
    const body = await c.req.json()

    // Check game exists
    const existing = await db
      .select({ status: games.status, merchantId: games.merchantId })
      .from(games)
      .where(eq(games.id, id))
      .limit(1)
    if (existing.length === 0) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Game not found' } },
        404,
      )
    }

    // Build update object from allowed fields
    const updates: Record<string, unknown> = {}
    if (body.name !== undefined) updates.name = body.name
    if (body.description !== undefined) updates.description = body.description
    if (body.status !== undefined) updates.status = body.status
    if (body.globalWinRate !== undefined) updates.globalWinRate = String(body.globalWinRate)
    if (body.branding !== undefined) updates.branding = body.branding
    if (body.scheduling !== undefined) updates.scheduling = body.scheduling
    if (body.frequencyLimit !== undefined) updates.frequencyLimit = body.frequencyLimit

    if (Object.keys(updates).length === 0) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'No fields to update' } },
        400,
      )
    }

    // Pin the main URL before activating a game, so that a merchant who never
    // chose a main game keeps the current one instead of switching silently.
    if (updates.status === 'active' && existing[0]!.status !== 'active') {
      const { merchantId } = existing[0]!
      const [merchant, currentGames] = await db.batch([
        db
          .select({ defaultGameId: merchants.defaultGameId })
          .from(merchants)
          .where(eq(merchants.id, merchantId))
          .limit(1),
        activeGames(db, merchantId),
      ])
      if (merchant[0] && !merchant[0].defaultGameId) {
        await db
          .update(merchants)
          .set({ defaultGameId: pickMainGame(currentGames, null)?.id ?? id })
          .where(eq(merchants.id, merchantId))
      }
    }

    const result = await db
      .update(games)
      .set(updates)
      .where(eq(games.id, id))
      .returning()

    return c.json({ success: true, data: result[0] })
  } catch (err) {
    console.error('Error updating game:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update game' } },
      500,
    )
  }
})

// POST /:id/prizes — Add a prize to an existing game
gamesRouter.post('/:id/prizes', async (c) => {
  try {
    const db = c.get('db')
    const gameId = c.req.param('id')
    const body = await c.req.json()

    const parsed = addPrizeSchema.safeParse(body)
    if (!parsed.success) {
      return c.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid input',
            details: parsed.error.flatten(),
          },
        },
        400,
      )
    }

    // The game with its merchant's plan, and its current prize count
    const [[game, countResult], tierLimits] = await Promise.all([
      db.batch([
        db
          .select({ subscriptionTier: merchants.subscriptionTier })
          .from(games)
          .innerJoin(merchants, eq(games.merchantId, merchants.id))
          .where(eq(games.id, gameId))
          .limit(1),
        db
          .select({ count: sql<number>`count(*)::int` })
          .from(prizes)
          .where(eq(prizes.gameId, gameId)),
      ]),
      getTierLimits(db),
    ])
    if (game.length === 0) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Game not found' } },
        404,
      )
    }

    // Enforce tier maxPrizes limit
    const tier = game[0]!.subscriptionTier as keyof typeof tierLimits
    const limits = tierLimits[tier] as Record<string, unknown> | undefined
    const maxPrizes = (limits?.maxPrizes as number) ?? 999
    if ((countResult[0]?.count ?? 0) >= maxPrizes) {
      return c.json(
        {
          success: false,
          error: {
            code: 'TIER_LIMIT',
            message: `Your plan allows ${maxPrizes} prize${maxPrizes !== 1 ? 's' : ''} per game.`,
          },
        },
        403,
      )
    }

    const p = parsed.data
    const inserted = await db
      .insert(prizes)
      .values({
        gameId,
        name: p.name,
        description: p.description,
        emoji: p.emoji,
        winRate: p.winRate,
        maxTotal: p.maxTotal,
        maxPerDay: p.maxPerDay,
        couponValidityDays: p.couponValidityDays,
        couponActivationDelayHours: p.couponActivationDelayHours,
        redemptionConditions: p.redemptionConditions ?? [],
      })
      .returning()

    return c.json({ success: true, data: inserted[0] }, 201)
  } catch (err) {
    console.error('Error adding prize:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to add prize' } },
      500,
    )
  }
})

// DELETE /:id — Delete game (cascades to prizes, plays)
gamesRouter.delete('/:id', async (c) => {
  try {
    const db = c.get('db')
    const id = c.req.param('id')

    const result = await db.delete(games).where(eq(games.id, id)).returning()

    if (result.length === 0) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Game not found' } },
        404,
      )
    }

    return c.json({ success: true, data: { id, deleted: true } })
  } catch (err) {
    console.error('Error deleting game:', err)
    return c.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to delete game' } },
      500,
    )
  }
})
