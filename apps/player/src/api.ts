const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8787'

export class GameApiError extends Error {
  code: string
  constructor(code: string, message: string) {
    super(message)
    this.code = code
    this.name = 'GameApiError'
  }
}

/** Build a play URL. `gameId` targets one game; without it the API serves the merchant's main game. */
function playUrl(slug: string, path: string, params: Record<string, string | null | undefined>) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value) query.set(key, value)
  }
  const qs = query.toString()
  return `${API_BASE}/api/v1/play/${slug}${path}${qs ? `?${qs}` : ''}`
}

export async function fetchGameConfig(slug: string, gameId?: string | null) {
  const res = await fetch(playUrl(slug, '', { game: gameId }))
  const json = await res.json()
  if (!json.success) {
    throw new GameApiError(
      json.error?.code || 'UNKNOWN',
      json.error?.message || 'Failed to load game',
    )
  }
  return json.data
}

export async function spinGame(
  slug: string,
  fingerprintId: string,
  completedActions: string[],
  testMode = false,
  hardwareId?: string,
  gameId?: string | null,
  email?: string,
) {
  const url = playUrl(slug, '/spin', { game: gameId, testmode: testMode ? 'unlimited' : null })
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fingerprintId, hardwareId, completedActions, email }),
  })
  const json = await res.json()
  if (!json.success) throw new GameApiError(json.error?.code || 'UNKNOWN', json.error?.message || 'Failed to play')
  return json.data
}

export async function fetchPlayerState(
  slug: string,
  fingerprintId: string,
  hardwareId?: string,
  gameId?: string | null,
) {
  const res = await fetch(playUrl(slug, '/state', { fingerprintId, hardwareId, game: gameId }))
  const json = await res.json()
  if (!json.success) return null
  return json.data
}

export interface RegisterResponse {
  emailSent: boolean
  prize: {
    name: string
    description?: string
    redemptionConditions?: string[]
  } | null
  coupon: {
    code: string
    validFrom: string
    validUntil: string
    redemptionConditions?: string[]
  } | null
}

export async function updatePlayerInfo(
  slug: string,
  fingerprintId: string,
  name: string,
  email: string,
  hardwareId?: string,
): Promise<RegisterResponse> {
  const res = await fetch(`${API_BASE}/api/v1/play/${slug}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fingerprintId, hardwareId, name, email }),
  })
  const json = await res.json()
  if (!json.success) throw new GameApiError(json.error?.code || 'UNKNOWN', json.error?.message || 'Failed to register')
  return json.data as RegisterResponse
}
