const PLAYER_BASE_URL = process.env.NEXT_PUBLIC_PLAYER_URL || 'http://localhost:3001'

/** Player link: one specific game with `gameId`, otherwise the merchant's main game. */
export function getPlayerUrl(merchantSlug: string, gameId?: string | null): string {
  const base = `${PLAYER_BASE_URL}/${merchantSlug}`
  return gameId ? `${base}?game=${encodeURIComponent(gameId)}` : base
}

/** Our own endpoint that renders the QR code of the matching player link. */
export function getQrImageUrl(
  merchantSlug: string,
  format: 'png' | 'svg',
  gameId?: string | null,
): string {
  const base = `/api/qr/${merchantSlug}?format=${format}`
  return gameId ? `${base}&game=${encodeURIComponent(gameId)}` : base
}
