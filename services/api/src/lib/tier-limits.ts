import { eq } from 'drizzle-orm'
import { platformSettings } from '@winandwin/db/schema'
import { TIER_LIMITS } from '@winandwin/shared/constants'
import type { Database } from '@winandwin/db'

// Module-level cache for tier limits from DB
let cachedMergedLimits: Record<string, Record<string, unknown>> | null = null
let tierLimitsCachedAt = 0
const TIER_LIMITS_CACHE_TTL = 30 * 1000 // 30 seconds (short cache for quick updates)

/** Deep merge DB tier limits over hardcoded defaults */
export async function getTierLimits(db: Database): Promise<typeof TIER_LIMITS> {
  const now = Date.now()
  if (cachedMergedLimits && now - tierLimitsCachedAt < TIER_LIMITS_CACHE_TTL) {
    return cachedMergedLimits as unknown as typeof TIER_LIMITS
  }

  try {
    const result = await db
      .select({ value: platformSettings.value })
      .from(platformSettings)
      .where(eq(platformSettings.key, 'tier_limits'))
      .limit(1)

    // Deep merge: for each tier, DB values win over the defaults
    const dbLimits = (result[0]?.value ?? {}) as Record<string, Record<string, unknown>>
    const merged: Record<string, Record<string, unknown>> = {}
    for (const [tier, defaults] of Object.entries(TIER_LIMITS)) {
      merged[tier] = { ...defaults, ...dbLimits[tier] }
    }
    cachedMergedLimits = merged
    tierLimitsCachedAt = now
    return merged as unknown as typeof TIER_LIMITS
  } catch (err) {
    console.error('Failed to fetch tier limits from DB, using defaults:', err)
  }

  return TIER_LIMITS
}

/** Monthly play limit of a tier (Infinity when unlimited). */
export function getMonthlyLimit(limits: typeof TIER_LIMITS, tier: string): number {
  return limits[tier as keyof typeof limits]?.monthlyPlays ?? 200
}

/** Start of the calendar month (UTC) that monthly limits are counted from. */
export function startOfMonth(): Date {
  const date = new Date()
  date.setUTCDate(1)
  date.setUTCHours(0, 0, 0, 0)
  return date
}
