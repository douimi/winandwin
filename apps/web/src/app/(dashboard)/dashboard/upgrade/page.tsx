'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/app-ui'
import { fetchUsageStats, type UsageStats } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantId, useMerchantTier } from '@/lib/merchant-context'
import { PlanComparison } from './plan-table'
import { isTier, type Tier } from './plans'
import { RequestDialog } from './request-dialog'
import { UPGRADE_TEXT } from './text'
import { UsageCard } from './usage-card'

export default function UpgradePage() {
  const { lang } = useApp()
  const text = UPGRADE_TEXT[lang]
  const merchantId = useMerchantId()
  const knownTier = useMerchantTier()
  const [usage, setUsage] = useState<UsageStats | 'error' | null>(null)
  const [requested, setRequested] = useState<Tier | null>(null)

  useEffect(() => {
    if (!merchantId) return setUsage('error')
    fetchUsageStats(merchantId)
      .then(setUsage)
      .catch(() => setUsage('error'))
  }, [merchantId])

  const tier = isTier(knownTier) ? knownTier : 'free'

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title={text.title} description={text.description} />
      <UsageCard tier={tier} usage={usage} text={text} locale={lang === 'fr' ? 'fr-FR' : 'en-GB'} />
      <section className="pt-4">
        <h2 className="text-2xl">{text.compare}</h2>
        <p className="mb-5 mt-1 text-[15px] text-muted-foreground">{text.noPayment}</p>
        <PlanComparison current={tier} text={text} lang={lang} onRequest={setRequested} />
      </section>
      {requested && (
        <RequestDialog
          merchantId={merchantId}
          current={tier}
          desired={requested}
          text={text}
          onClose={() => setRequested(null)}
        />
      )}
    </div>
  )
}
