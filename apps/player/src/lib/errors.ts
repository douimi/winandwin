import { GameApiError } from '../api'

export type ErrorKind =
  | 'network' | 'timeout' | 'noGame' | 'notFound' | 'notReady' | 'played' | 'monthlyLimit' | 'disabled' | 'unknown'

const API_CODES: Record<string, ErrorKind> = {
  NO_ACTIVE_GAME: 'noGame',
  NOT_FOUND: 'notFound',
  ACTIONS_REQUIRED: 'notReady',
  ALREADY_WON: 'played',
  COOLDOWN_ACTIVE: 'played',
  MAX_WINS_REACHED: 'played',
  ALL_CTAS_COMPLETED: 'played',
  MONTHLY_LIMIT_REACHED: 'monthlyLimit',
  MERCHANT_DISABLED: 'disabled',
}

export function classifyError(err: unknown): ErrorKind {
  if (err instanceof GameApiError) return API_CODES[err.code] ?? 'unknown'
  if (err instanceof DOMException && err.name === 'AbortError') return 'timeout'
  // fetch() rejects with a TypeError when offline; the message differs per browser
  if (err instanceof TypeError) return 'network'
  return 'unknown'
}

/** Reject when `promise` takes longer than `ms` (default 10 seconds). */
export function withTimeout<T>(promise: Promise<T>, ms = 10_000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new DOMException('Request timed out', 'AbortError')), ms)
    promise.then(resolve, reject).finally(() => clearTimeout(timer))
  })
}
