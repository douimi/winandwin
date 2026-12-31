import type { AdminMerchantRow } from '@/lib/admin-api'
import { daysSince } from '@/app/(dashboard)/dashboard/coupons/_ui/format'

const NEAR_LIMIT = 80
const GRACE_DAYS = 7
/** Before this day of the month, "no games this month" says nothing yet. */
const MONTH_SIGNAL_DAY = 10

type Usage = Pick<AdminMerchantRow, 'playsThisMonth' | 'monthlyLimit'>

/** Share of the monthly limit used, in percent; null without a limit. */
export function usagePercent({ playsThisMonth, monthlyLimit }: Usage) {
  return monthlyLimit ? Math.round((playsThisMonth / monthlyLimit) * 100) : null
}

export function isNearLimit(merchant: AdminMerchantRow) {
  return !merchant.disabled && (usagePercent(merchant) ?? 0) >= NEAR_LIMIT
}

/** Past the first week and still never played, or silent this month. */
export function isInactive(merchant: AdminMerchantRow) {
  if (merchant.disabled || daysSince(merchant.createdAt) < GRACE_DAYS) return false
  if (merchant.totalGamesPlayed === 0) return true
  return merchant.playsThisMonth === 0 && new Date().getUTCDate() >= MONTH_SIGNAL_DAY
}
