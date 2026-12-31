'use client'

import { Button, cn } from '@winandwin/ui'
import { Check } from 'lucide-react'
import { useState } from 'react'
import { Modal } from '@/app/(dashboard)/dashboard/coupons/_ui/modal'
import { useAdmin } from '../../../admin-lang-context'
import { MERCHANTS_TEXT } from '../text'
import { changeMerchantTier } from './actions'

const TIERS = ['free', 'starter', 'pro', 'enterprise']

export function TierChanger({
  merchantId,
  merchantName,
  currentTier,
  onChanged,
  onFailed,
}: {
  merchantId: string
  merchantName: string
  currentTier: string
  onChanged: () => void
  onFailed: () => void
}) {
  const { txt, lang } = useAdmin()
  const t = MERCHANTS_TEXT[lang]
  const [wanted, setWanted] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const label = (tier: string) => txt.tiers[tier] ?? tier

  async function save(tier: string) {
    setSaving(true)
    const result = await changeMerchantTier(merchantId, tier).catch(() => ({ success: false }))
    setSaving(false)
    setWanted(null)
    if (result.success) onChanged()
    else onFailed()
  }

  return (
    <>
      <div role="group" aria-label={t.planTitle} className="grid grid-cols-2 gap-2">
        {TIERS.map((tier) => {
          const current = tier === currentTier
          return (
            <button
              key={tier}
              type="button"
              aria-pressed={current}
              onClick={() => !current && setWanted(tier)}
              className={cn(
                'flex h-11 items-center justify-between rounded-lg border px-3 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                current
                  ? 'cursor-default border-foreground bg-foreground text-background'
                  : 'border-input hover:border-foreground/40 hover:bg-secondary',
              )}
            >
              {label(tier)}
              {current && <Check aria-hidden="true" className="size-4" />}
            </button>
          )
        })}
      </div>
      {wanted && (
        <Modal
          title={t.planConfirmTitle}
          lang={lang}
          onClose={() => setWanted(null)}
          footer={
            <>
              <Button type="button" variant="outline" onClick={() => setWanted(null)}>
                {txt.cancel}
              </Button>
              <Button type="button" disabled={saving} onClick={() => save(wanted)}>
                {saving ? txt.saving : t.planConfirm}
              </Button>
            </>
          }
        >
          <p className="font-semibold">
            {merchantName} : {label(currentTier)} → {label(wanted)}
          </p>
          <p className="mt-1 text-muted-foreground">{t.planConfirmBody}</p>
        </Modal>
      )}
    </>
  )
}
