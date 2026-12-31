'use client'

import { useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { PageHeader } from '@/components/app-ui'
import { type CouponStats, fetchCouponStats } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantId } from '@/lib/merchant-context'
import { readCouponCode } from './_ui/coupon'
import { Counter } from './counter'
import { History } from './history'
import { COUPONS_TEXT } from './text'

export default function CouponsPage() {
  const { lang } = useApp()
  const t = COUPONS_TEXT[lang]
  const merchantId = useMerchantId()
  const codeFromUrl = readCouponCode(useSearchParams().get('code') ?? '')
  const [stats, setStats] = useState<CouponStats | null>(null)
  // Bumped when a coupon is redeemed at the counter, so the history follows
  const [version, setVersion] = useState(0)

  const loadStats = useCallback(() => {
    if (!merchantId) return
    // The figures are a bonus: the page works without them
    fetchCouponStats(merchantId).then(setStats, () => {})
  }, [merchantId])

  useEffect(loadStats, [loadStats])

  return (
    <div className="space-y-10">
      <div className="space-y-6">
        <PageHeader title={t.title} description={t.description} />
        <Counter
          initialCode={codeFromUrl}
          onRedeemed={() => {
            setVersion((v) => v + 1)
            loadStats()
          }}
        />
      </div>
      <History stats={stats} version={version} onChanged={loadStats} />
    </div>
  )
}
