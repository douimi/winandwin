import { and, asc, eq } from 'drizzle-orm'
import { games } from '@winandwin/db/schema'
import type { Database } from '@winandwin/db'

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
 * Resolve the game to play. With a gameId (/slug?game=<id>) only that game is
 * eligible: if it is paused or deleted nothing is returned, rather than
 * silently serving a different game than the one on the printed QR code.
 */
export async function resolveActiveGame(
  db: Database,
  merchant: { id: string; defaultGameId: string | null },
  gameId?: string,
) {
  const activeGames = await db.query.games.findMany({
    where: and(
      eq(games.merchantId, merchant.id),
      eq(games.status, 'active'),
      gameId ? eq(games.id, gameId) : undefined,
    ),
    with: { prizes: true },
    orderBy: [asc(games.createdAt), asc(games.id)],
  })
  return gameId ? activeGames[0] : pickMainGame(activeGames, merchant.defaultGameId)
}
