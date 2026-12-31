'use client'

import { TIER_LIMITS } from '@winandwin/shared/constants'
import Link from 'next/link'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantTier } from '@/lib/merchant-context'
import { LIST_TEXT } from './list-text'

/**
 * Shown once the plan's number of games is reached. Only a warning: the API
 * decides, because an admin can raise the limits of a plan.
 */
export function TierLimitBanner({ gameCount }: { gameCount: number }) {
  const t = LIST_TEXT[useApp().lang]
  const tier = useMerchantTier() as keyof typeof TIER_LIMITS
  const max: number = TIER_LIMITS[tier]?.maxGames ?? Number.POSITIVE_INFINITY
  if (gameCount < max) return null

  return (
    <p className="rounded-xl bg-warning-soft px-4 py-3 text-[15px] text-warning">
      {t.limit(max)}{' '}
      <Link href="/dashboard/upgrade" className="font-semibold underline underline-offset-4">
        {t.seePlans}
      </Link>
    </p>
  )
}
