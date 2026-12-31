'use client'

import { Button } from '@winandwin/ui'
import { ArrowLeft, ArrowUpRight, CircleOff } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { EmptyState, Pill } from '@/components/app-ui'
import {
  AdminApiError,
  type AdminMerchantDetail,
  fetchAdminMerchantDetail,
  updateAdminMerchant,
} from '@/lib/admin-api'
import { getPlayerUrl } from '@/lib/player-url'
import { formatDate, formatNumber } from '@/app/(dashboard)/dashboard/coupons/_ui/format'
import { LoadError } from '@/app/(dashboard)/dashboard/coupons/_ui/list-controls'
import { useToast } from '@/app/(dashboard)/dashboard/coupons/_ui/toast'
import { useAdmin } from '../../../admin-lang-context'
import { Panel } from '../../_ui/panel'
import { Usage } from '../../_ui/usage'
import { DisableDialog } from '../disable-dialog'
import { MERCHANTS_TEXT } from '../text'
import { DangerZone } from './danger-zone'
import { MerchantCoupons, MerchantGames, MerchantPlayers } from './merchant-lists'
import { TierChanger } from './tier-changer'

export default function AdminMerchantDetailPage() {
  const { txt, lang } = useAdmin()
  const t = MERCHANTS_TEXT[lang]
  const { id } = useParams<{ id: string }>()
  const [detail, setDetail] = useState<AdminMerchantDetail | null>(null)
  const [error, setError] = useState<'missing' | 'failed' | null>(null)
  const [askingDisable, setAskingDisable] = useState(false)
  const [busy, setBusy] = useState(false)
  const { toast, notify } = useToast(lang)

  const load = useCallback(() => {
    setError(null)
    fetchAdminMerchantDetail(id).then(setDetail, (reason) =>
      setError(reason instanceof AdminApiError && reason.status === 404 ? 'missing' : 'failed'),
    )
  }, [id])

  useEffect(load, [load])

  async function setDisabled(disabled: boolean) {
    if (!detail) return
    setAskingDisable(false)
    setBusy(true)
    try {
      await updateAdminMerchant(id, { disabled })
      setDetail({ ...detail, merchant: { ...detail.merchant, disabled } })
      notify('success', `${detail.merchant.name} ${disabled ? t.disabledToast : t.enabledToast}`)
    } catch {
      notify('error', txt.actionFailed)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/merchants"
        className="-ml-2 inline-flex h-11 items-center gap-1.5 rounded-lg px-2 text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring sm:h-9"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {t.back}
      </Link>
      {error === 'missing' ? (
        <EmptyState
          title={t.notFoundTitle}
          action={
            <Button asChild variant="outline">
              <Link href="/admin/merchants">{t.showAll}</Link>
            </Button>
          }
        >
          {t.notFoundBody}
        </EmptyState>
      ) : error ? (
        <LoadError onRetry={load} lang={lang} />
      ) : !detail ? (
        <div aria-hidden="true" className="space-y-6">
          <div className="skeleton h-24 rounded-xl" />
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
            <div className="skeleton h-96 rounded-xl" />
            <div className="skeleton h-72 rounded-xl" />
          </div>
        </div>
      ) : (
        <>
          <Identity detail={detail} />
          {detail.merchant.disabled && (
            <div className="flex flex-col gap-4 rounded-xl bg-destructive-soft px-5 py-4 sm:flex-row sm:items-center">
              <CircleOff aria-hidden="true" className="size-6 shrink-0 text-destructive max-sm:hidden" />
              <div className="flex-1">
                <p className="font-semibold">{t.offlineTitle}</p>
                <p className="text-[15px]">{t.offlineBody}</p>
              </div>
              <Button type="button" variant="ink" className="max-sm:h-11" disabled={busy} onClick={() => setDisabled(false)}>
                {t.enable}
              </Button>
            </div>
          )}
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
            <div className="space-y-6 xl:order-2">
              <UsagePanel usage={detail.usage} />
              <Panel title={t.planTitle}>
                <div className="p-5">
                  <TierChanger
                    merchantId={id}
                    merchantName={detail.merchant.name}
                    currentTier={detail.merchant.subscriptionTier}
                    onChanged={() => {
                      notify('success', t.planChanged)
                      load()
                    }}
                    onFailed={() => notify('error', txt.actionFailed)}
                  />
                </div>
              </Panel>
            </div>
            <div className="grid min-w-0 gap-6">
              <MerchantGames games={detail.games} />
              <MerchantPlayers players={detail.recentPlayers} total={detail.playerCount} />
              <MerchantCoupons coupons={detail.coupons} />
              <DangerZone
                merchant={detail.merchant}
                onDisable={() => setAskingDisable(true)}
                onReset={load}
                notify={notify}
              />
            </div>
          </div>
          {askingDisable && (
            <DisableDialog
              name={detail.merchant.name}
              onConfirm={() => setDisabled(true)}
              onClose={() => setAskingDisable(false)}
            />
          )}
        </>
      )}
      {toast}
    </div>
  )
}

function Identity({ detail }: { detail: AdminMerchantDetail }) {
  const { txt, lang } = useAdmin()
  const t = MERCHANTS_TEXT[lang]
  const { merchant } = detail
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="min-w-0 break-words text-3xl leading-tight">{merchant.name}</h1>
          <Pill tone={merchant.disabled ? 'danger' : 'success'}>{merchant.disabled ? t.offline : t.online}</Pill>
        </div>
        <p className="mt-1 text-[15px] text-muted-foreground">
          {txt.categories[merchant.category] ?? merchant.category}, {t.since} {formatDate(merchant.createdAt, lang)}
        </p>
        <p className="mt-1 flex flex-wrap gap-x-5 text-[15px] font-medium">
          <a href={`mailto:${merchant.email}`} className="inline-flex min-h-11 items-center break-all underline-offset-4 hover:underline sm:min-h-0">
            {merchant.email}
          </a>
          {merchant.phone && (
            <a href={`tel:${merchant.phone}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline sm:min-h-0">
              {merchant.phone}
            </a>
          )}
        </p>
      </div>
      <Button asChild variant="outline" className="shrink-0 max-sm:h-11">
        <a href={getPlayerUrl(merchant.slug)} target="_blank" rel="noopener noreferrer">
          {t.openPlayerPage}
          <ArrowUpRight />
        </a>
      </Button>
    </header>
  )
}

function UsagePanel({ usage }: { usage: AdminMerchantDetail['usage'] }) {
  const { txt, lang } = useAdmin()
  const t = MERCHANTS_TEXT[lang]
  const left = usage.monthlyLimit === null ? null : usage.monthlyLimit - usage.playsThisMonth
  return (
    <Panel title={t.usageTitle}>
      <div className="p-5">
        <p className="mb-2 font-display text-5xl font-bold leading-none tabular-nums tracking-tight">
          {formatNumber(usage.playsThisMonth, lang)}
        </p>
        <Usage {...usage} txt={txt} lang={lang} />
        <p className="mt-3 text-[15px]">
          {left === null
            ? t.usageUnlimited
            : left > 0
              ? `${formatNumber(left, lang)} ${t.usageLeft}`
              : t.usageReached}
        </p>
      </div>
    </Panel>
  )
}
