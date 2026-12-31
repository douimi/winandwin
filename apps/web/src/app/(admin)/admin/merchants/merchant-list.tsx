import Link from 'next/link'
import type { AdminMerchantRow } from '@/lib/admin-api'
import { formatDate, formatNumber } from '@/app/(dashboard)/dashboard/coupons/_ui/format'
import { useAdmin } from '../../admin-lang-context'
import { PlanPill } from '../_ui/plan-pill'
import { Switch } from '../_ui/switch'
import { Usage } from '../_ui/usage'
import { MERCHANTS_TEXT } from './text'

// One grid for the header and the rows; on phones the cells stack into a card
const GRID =
  'lg:grid lg:grid-cols-[minmax(0,1.6fr)_6rem_minmax(0,1.2fr)_5rem_7rem_4rem] lg:items-center lg:gap-5 lg:px-5'

export function MerchantList({
  merchants,
  busyId,
  onToggle,
}: {
  merchants: AdminMerchantRow[]
  busyId: string | null
  onToggle: (merchant: AdminMerchantRow, online: boolean) => void
}) {
  const { txt, lang } = useAdmin()
  const t = MERCHANTS_TEXT[lang]
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div
        aria-hidden="true"
        className={`hidden h-11 border-b border-border text-[13px] font-medium text-muted-foreground ${GRID}`}
      >
        <span>{t.colMerchant}</span>
        <span>{t.colPlan}</span>
        <span>{t.colUsage}</span>
        <span className="text-right">{t.colPlayers}</span>
        <span>{t.colJoined}</span>
        <span className="text-center">{t.colOnline}</span>
      </div>
      <ul className="divide-y divide-border">
        {merchants.map((merchant) => (
          <li
            key={merchant.id}
            className={`relative flex flex-wrap items-center gap-x-3 gap-y-2.5 px-4 py-3.5 transition-colors hover:bg-background lg:py-2 ${GRID}`}
          >
            <div className="min-w-0 flex-1">
              {/* The link covers the whole row; the switch sits above it */}
              <Link
                href={`/admin/merchants/${merchant.id}`}
                className="block truncate text-[15px] font-semibold after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
              >
                {merchant.name}
              </Link>
              <p className="truncate text-sm text-muted-foreground">
                {txt.categories[merchant.category] ?? merchant.category}, {merchant.email}
              </p>
            </div>
            <div className="max-lg:order-1">
              <PlanPill tier={merchant.subscriptionTier} txt={txt} />
            </div>
            <Usage {...merchant} txt={txt} lang={lang} className="max-lg:order-3 max-lg:basis-full" />
            <p className="text-right text-sm tabular-nums max-lg:hidden">{formatNumber(merchant.totalPlayers, lang)}</p>
            <p className="text-sm text-muted-foreground max-lg:hidden">{formatDate(merchant.createdAt, lang)}</p>
            <div className="relative -my-2 flex justify-center max-lg:order-2 max-lg:-mr-2">
              <Switch
                checked={!merchant.disabled}
                label={`${t.switchLabel} ${merchant.name}`}
                disabled={busyId === merchant.id}
                onChange={(online) => onToggle(merchant, online)}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
