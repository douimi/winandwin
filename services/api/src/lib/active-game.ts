import { and, asc, eq, sql, type SQL } from 'drizzle-orm'
import { games, merchants, prizes } from '@winandwin/db/schema'
import type { Database } from '@winandwin/db'

/**
 * Id of the merchant behind a slug, as a subquery: lets the queries that
 * depend on the merchant travel in the same batch as the merchant lookup.
 */
export function merchantIdBySlug(slug: string): SQL {
  return sql`(select m.id from ${merchants} m where m.slug = ${slug})`
}

/**
 * Pick the game served on the merchant's main URL (/slug) among its active
 * games (oldest first): the one the merchant chose, else the oldest — so
 * activating a new game never takes over a link that is already in use.
 */
export function pickMainGame<T extends { id: string }>(
  activeGames: T[],
  defaultGameId: string | null,
): T | undefined {
  return activeGames.find((g) => g.id === defaultGameId) ?? activeGames[0]
}

/**
 * Pick the game to play among the result of an activeGames* query. With a
 * gameId (/slug?game=<id>) only that game is eligible: if it is paused or
 * deleted nothing is returned, rather than silently serving a different game
 * than the one on the printed QR code.
 */
export function pickGame<T extends { id: string }>(
  activeGames: T[],
  defaultGameId: string | null,
  gameId?: string,
): T | undefined {
  return gameId ? activeGames[0] : pickMainGame(activeGames, defaultGameId)
}

/** Fixed order, so the wheel does not change when a prize is edited or won. */
export const PRIZE_ORDER = [asc(prizes.createdAt), asc(prizes.id)]

function activeGamesFilter(merchantId: string | SQL, gameId?: string) {
  return and(
    eq(games.merchantId, merchantId),
    eq(games.status, 'active'),
    gameId ? eq(games.id, gameId) : undefined,
  )
}

const OLDEST_FIRST = [asc(games.createdAt), asc(games.id)]

/** Candidates for pickGame, without prizes. */
export function activeGames(db: Database, merchantId: string | SQL, gameId?: string) {
  return db
    .select({ id: games.id, frequencyLimit: games.frequencyLimit })
    .from(games)
    .where(activeGamesFilter(merchantId, gameId))
    .orderBy(...OLDEST_FIRST)
}

/** Candidates for pickGame, with their prizes. */
export function activeGamesWithPrizes(db: Database, merchantId: string | SQL, gameId?: string) {
  return db.query.games.findMany({
    where: activeGamesFilter(merchantId, gameId),
    with: { prizes: { orderBy: PRIZE_ORDER } },
    orderBy: OLDEST_FIRST,
  })
}
