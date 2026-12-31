'use client'

import { Button, cn } from '@winandwin/ui'
import { TriangleAlert } from 'lucide-react'
import { useEffect, useState } from 'react'
import { type AdminMerchantRow, fetchAdminMerchants } from '@/lib/admin-api'
import { formatNumber } from '@/app/(dashboard)/dashboard/coupons/_ui/format'
import { useAdmin } from '../../admin-lang-context'
import { Panel } from '../_ui/panel'
import { PlanPill } from '../_ui/plan-pill'
import { SETTINGS_TEXT } from './text'

export type TierLimits = Record<string, { monthlyPlays: number; [key: string]: unknown }>

const TIERS = ['free', 'starter', 'pro', 'enterprise']
/** The API reads this value and above as "no limit". */
const UNLIMITED = 999_999
const DEFAULTS: Record<string, number> = { free: 200, starter: 2000, pro: 20_000, enterprise: UNLIMITED }

export function TierLimitsForm({
  saved,
  onSave,
}: { saved: TierLimits | undefined; onSave: (limits: TierLimits) => Promise<boolean> }) {
  const { txt, lang } = useAdmin()
  const t = SETTINGS_TEXT[lang]
  // Only what was changed, as typed
  const [edits, setEdits] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [merchants, setMerchants] = useState<AdminMerchantRow[] | null>(null)

  useEffect(() => {
    // Only used to show who a change affects: the form works without it
    fetchAdminMerchants().then(setMerchants, () => {})
  }, [])

  const savedLimit = (tier: string) => saved?.[tier]?.monthlyPlays ?? DEFAULTS[tier] ?? 0
  const typed = (tier: string) => edits[tier] ?? String(savedLimit(tier))
  const invalid = TIERS.some((tier) => typed(tier) === '')
  const changed = TIERS.some((tier) => typed(tier) !== String(savedLimit(tier)))

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (invalid || !changed) return
    setSaving(true)
    const limits = Object.fromEntries(
      TIERS.map((tier) => [tier, { ...saved?.[tier], monthlyPlays: Number(typed(tier)) }]),
    )
    if (await onSave(limits)) setEdits({})
    setSaving(false)
  }

  return (
    <Panel title={t.limitsTitle}>
      <form onSubmit={handleSubmit}>
        <p className="px-5 pt-4 text-[15px] text-muted-foreground">
          {t.limitsBody} {!saved && t.limitsDefault}
        </p>
        <div className="mt-2 divide-y divide-border">
          {TIERS.map((tier) => (
            <TierRow
              key={tier}
              tier={tier}
              value={typed(tier)}
              fallback={Math.min(savedLimit(tier), UNLIMITED - 1) === UNLIMITED - 1 ? 20_000 : savedLimit(tier)}
              changed={typed(tier) !== String(savedLimit(tier))}
              merchants={merchants?.filter((merchant) => merchant.subscriptionTier === tier) ?? null}
              onChange={(value) => setEdits((current) => ({ ...current, [tier]: value }))}
            />
          ))}
        </div>
        {changed && (
          <div className="flex flex-col gap-2 border-t border-border bg-background px-5 py-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" className="max-sm:h-11" onClick={() => setEdits({})}>
              {t.undo}
            </Button>
            <Button type="submit" className="max-sm:order-first max-sm:h-11" disabled={invalid || saving}>
              {saving ? txt.saving : t.saveLimits}
            </Button>
          </div>
        )}
      </form>
    </Panel>
  )
}

function TierRow({
  tier,
  value,
  fallback,
  changed,
  merchants,
  onChange,
}: {
  tier: string
  value: string
  fallback: number
  changed: boolean
  merchants: AdminMerchantRow[] | null
  onChange: (value: string) => void
}) {
  const { txt, lang } = useAdmin()
  const t = SETTINGS_TEXT[lang]
  const limit = Number(value)
  const unlimited = limit >= UNLIMITED
  const stopped =
    changed && value !== '' && !unlimited
      ? (merchants ?? []).filter((merchant) => !merchant.disabled && merchant.playsThisMonth >= limit).length
      : 0

  return (
    <div className="px-5 py-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="min-w-36 flex-1">
          <PlanPill tier={tier} txt={txt} />
          {merchants && (
            <p className="mt-1 text-sm text-muted-foreground">
              {merchants.length === 0
                ? t.noShop
                : `${formatNumber(merchants.length, lang)} ${merchants.length === 1 ? t.shopOnPlan : t.shopsOnPlan}`}
            </p>
          )}
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-[15px]">
          <input
            type="checkbox"
            checked={unlimited}
            onChange={(event) => onChange(String(event.target.checked ? UNLIMITED : fallback))}
            className="size-5 accent-foreground"
          />
          {t.unlimited}
        </label>
        <div className="max-sm:basis-full sm:w-72">
          <div className="flex items-center gap-3">
            <input
              type="text"
              inputMode="numeric"
              aria-label={`${t.limitFor} ${txt.tiers[tier] ?? tier}`}
              aria-invalid={value === ''}
              disabled={unlimited}
              value={unlimited ? '' : value}
              placeholder={unlimited ? '∞' : undefined}
              onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, 6))}
              className={cn(
                'h-11 w-28 rounded-lg border bg-card px-3 text-right font-display text-lg font-bold tabular-nums focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:bg-secondary',
                value === '' ? 'border-destructive' : changed ? 'border-foreground' : 'border-input',
              )}
            />
            <span className="text-sm leading-tight text-muted-foreground">
              {t.perMonth}
              {!unlimited && limit > 0 && (
                <span className="block">
                  {t.perDay} {formatNumber(Math.max(1, Math.round(limit / 30)), lang)} {t.perDayUnit}
                </span>
              )}
            </span>
          </div>
        </div>
      </div>
      {value === '' && (
        <p role="alert" className="mt-2 text-sm font-semibold text-destructive sm:text-right">
          {t.invalid}
        </p>
      )}
      {stopped > 0 && (
        <p role="status" className="mt-3 flex items-center gap-2 rounded-lg bg-warning-soft px-3 py-2 text-sm font-medium text-warning">
          <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
          {stopped} {stopped === 1 ? t.wouldStopOne : t.wouldStopMany}
        </p>
      )}
    </div>
  )
}
