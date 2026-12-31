import type { Context } from 'hono'
import { createMiddleware } from 'hono/factory'
import type { AppEnv } from '../types'

interface RateLimitEntry {
  count: number
  resetAt: number
}

// In-memory store with TTL cleanup (per-isolate in Cloudflare Workers)
const store = new Map<string, RateLimitEntry>()

// Clean up expired entries periodically
let lastCleanup = Date.now()
function cleanupStore() {
  const now = Date.now()
  // Run cleanup at most every 60 seconds
  if (now - lastCleanup < 60_000) return
  lastCleanup = now
  for (const [key, entry] of store) {
    if (now > entry.resetAt) {
      store.delete(key)
    }
  }
}

function checkRateLimit(key: string, maxRequests: number, windowMs: number): { allowed: boolean; remaining: number; resetAt: number } {
  cleanupStore()

  const now = Date.now()
  const entry = store.get(key)

  if (!entry || now > entry.resetAt) {
    // New window
    const resetAt = now + windowMs
    store.set(key, { count: 1, resetAt })
    return { allowed: true, remaining: maxRequests - 1, resetAt }
  }

  entry.count++
  if (entry.count > maxRequests) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt }
  }

  return { allowed: true, remaining: maxRequests - entry.count, resetAt: entry.resetAt }
}

function getClientIP(c: { req: { header: (name: string) => string | undefined } }): string {
  return (
    c.req.header('cf-connecting-ip') ||
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
    c.req.header('x-real-ip') ||
    'unknown'
  )
}

const ONE_MINUTE = 60_000

/**
 * Rate limiting for player-facing routes: 30 requests/min per IP
 */
export const playerRateLimit = createMiddleware<AppEnv>(async (c, next) => {
  const ip = getClientIP(c)
  const key = `player:${ip}`
  const { allowed, remaining, resetAt } = checkRateLimit(key, 30, ONE_MINUTE)

  c.header('X-RateLimit-Limit', '30')
  c.header('X-RateLimit-Remaining', String(remaining))
  c.header('X-RateLimit-Reset', String(Math.ceil(resetAt / 1000)))

  if (!allowed) {
    return c.json(
      {
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please wait a moment before trying again.',
        },
      },
      429,
    )
  }

  await next()
})

/** Public coupon page lookups: 30 requests/min per IP */
export const publicRateLimit = createMiddleware<AppEnv>(async (c, next) => {
  if (!checkRateLimit(`public:${getClientIP(c)}`, 30, ONE_MINUTE).allowed) {
    return tooManyRequests(c)
  }
  await next()
})

/** Coupon PIN entry: 10 attempts/min per IP, to slow down PIN guessing */
export const pinRateLimit = createMiddleware<AppEnv>(async (c, next) => {
  if (!checkRateLimit(`pin:${getClientIP(c)}`, 10, ONE_MINUTE).allowed) {
    return tooManyRequests(c)
  }
  await next()
})

function tooManyRequests(c: Context<AppEnv>) {
  return c.json(
    {
      success: false,
      error: { code: 'RATE_LIMITED', message: 'Too many requests. Please try again in a minute.' },
    },
    429,
  )
}

/**
 * Rate limiting for merchant API routes: 120 requests/min per merchant.
 * Runs after merchantAuth. Not keyed by IP: the dashboard's server-side
 * calls all come from the same few Vercel addresses.
 */
export const merchantRateLimit = createMiddleware<AppEnv>(async (c, next) => {
  const key = `merchant:${c.get('merchantId') ?? c.get('userId')}`
  const { allowed, remaining, resetAt } = checkRateLimit(key, 120, ONE_MINUTE)

  c.header('X-RateLimit-Limit', '120')
  c.header('X-RateLimit-Remaining', String(remaining))
  c.header('X-RateLimit-Reset', String(Math.ceil(resetAt / 1000)))

  if (!allowed) {
    return c.json(
      {
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please slow down and try again shortly.',
        },
      },
      429,
    )
  }

  await next()
})

/**
 * Rate limiting for admin routes: 120 requests/min per IP
 */
export const adminRateLimit = createMiddleware<AppEnv>(async (c, next) => {
  const ip = getClientIP(c)
  const key = `admin:${ip}`
  const { allowed, remaining, resetAt } = checkRateLimit(key, 120, ONE_MINUTE)

  c.header('X-RateLimit-Limit', '120')
  c.header('X-RateLimit-Remaining', String(remaining))
  c.header('X-RateLimit-Reset', String(Math.ceil(resetAt / 1000)))

  if (!allowed) {
    return c.json(
      {
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please slow down and try again shortly.',
        },
      },
      429,
    )
  }

  await next()
})
