'use client'

import { Button } from '@winandwin/ui'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { EmptyState, Segmented } from '@/components/app-ui'
import {
  type CouponSortField,
  type CouponStats,
  type CouponStatusFilter,
  type CouponWithDetails,
  fetchCoupons,
  redeemCoupon,
  revokeCoupon,
} from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantId, useMerchantTier } from '@/lib/merchant-context'
import { hasFeature } from '@/lib/tier-features'
import { downloadCsv, fetchAllPages } from './_ui/csv'
import { formatNumber } from './_ui/format'
import { ExportButton, LoadError, Pagination, SearchField, SortSelect } from './_ui/list-controls'
import { ConditionList } from './_ui/ticket'
import { Modal } from './_ui/modal'
import { useToast } from './_ui/toast'
import { type ListQuery, usePagedList } from './_ui/use-paged-list'
import { CouponCards, CouponTable, HistorySkeleton } from './history-list'
import { COUPONS_TEXT } from './text'

interface CouponQuery extends ListQuery<CouponSortField> {
  status: CouponStatusFilter | ''
}

const INITIAL: CouponQuery = { page: 1, pageSize: 20, sort: 'createdAt', dir: 'desc', search: '', status: '' }

export type RowAction = { kind: 'redeem' | 'revoke'; coupon: CouponWithDetails }

export function History({
  stats,
  version,
  onChanged,
}: { stats: CouponStats | null; version: number; onChanged: () => void }) {
  const { lang } = useApp()
  const t = COUPONS_TEXT[lang]
  const merchantId = useMerchantId()
  const canExport = hasFeature(useMerchantTier(), 'coupons.export')
  const [confirming, setConfirming] = useState<RowAction | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)
  const { toast, notify } = useToast(lang)

  const load = useCallback(
    ({ status, search, ...query }: CouponQuery) =>
      fetchCoupons({ merchantId, ...query, search: search || undefined, status: status || undefined }),
    [merchantId],
  )
  const list = usePagedList<CouponSortField, CouponQuery, Awaited<ReturnType<typeof load>>>(load, INITIAL)
  const { query, update, data, loading } = list

  const reloadRef = useRef(list.reload)
  reloadRef.current = list.reload
  useEffect(() => {
    if (version > 0) reloadRef.current()
  }, [version])

  async function runAction({ kind, coupon }: RowAction) {
    setConfirming(null)
    setBusyId(coupon.id)
    try {
      await (kind === 'redeem' ? redeemCoupon(coupon.id) : revokeCoupon(coupon.id))
      notify('success', `${coupon.code} ${kind === 'redeem' ? t.redeemedToast : t.revokedToast}`)
      onChanged()
    } catch {
      notify('error', t.actionFailed)
    } finally {
      setBusyId(null)
      list.reload()
    }
  }

  async function handleExport() {
    setExporting(true)
    try {
      const rows = await fetchAllPages((page, pageSize) => load({ ...query, page, pageSize }))
      downloadCsv(
        'coupons',
        [t.code, t.prize, t.status, t.customer, t.email, t.validFrom, t.validUntil, t.redeemedAt, t.createdAt, t.conditions],
        rows.map((c) => [
          c.code,
          c.prizeName,
          c.status,
          c.playerName,
          c.playerEmail,
          c.validFrom,
          c.validUntil,
          c.redeemedAt,
          c.createdAt,
          c.redemptionConditions.join(' | '),
        ]),
      )
    } catch {
      notify('error', t.exportFailed)
    } finally {
      setExporting(false)
    }
  }

  const coupons = data?.data ?? []
  const filtered = Boolean(query.search || query.status)
  const rowProps = { coupons, busyId, onAction: setConfirming, t, lang }

  return (
    <section aria-labelledby="history-title" className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="history-title" className="text-2xl">
            {t.historyTitle}
          </h2>
          <StatLine stats={stats} />
        </div>
        <ExportButton
          allowed={canExport}
          busy={exporting}
          disabled={!data?.pagination.total}
          onClick={handleExport}
          lang={lang}
        />
      </div>

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <Segmented
          label={t.statusLabel}
          value={query.status}
          onChange={(status) => update({ status })}
          options={[
            { value: '', label: t.all },
            { value: 'active', label: t.filterActive },
            { value: 'redeemed', label: t.filterRedeemed },
            { value: 'expired', label: t.filterExpired },
            { value: 'revoked', label: t.filterRevoked },
          ]}
        />
        <div className="flex flex-1 flex-col gap-3 sm:flex-row xl:justify-end">
          <SearchField
            label={t.searchLabel}
            value={list.searchText}
            onChange={list.setSearchText}
            lang={lang}
            className="flex-1 xl:max-w-sm"
          />
          <SortSelect
            value={query.sort}
            dir={query.dir}
            onChange={(sort, dir) => update({ sort, dir })}
            options={[
              { value: 'createdAt', label: t.createdAt },
              { value: 'validFrom', label: t.validFrom },
              { value: 'validUntil', label: t.validUntil },
              { value: 'redeemedAt', label: t.redeemedAt },
              { value: 'code', label: t.code },
              { value: 'prizeName', label: t.prize },
              { value: 'status', label: t.status },
              { value: 'playerName', label: t.customer },
              { value: 'playerEmail', label: t.email },
            ]}
            lang={lang}
          />
        </div>
      </div>

      {list.failed ? (
        <LoadError onRetry={list.reload} lang={lang} />
      ) : !data ? (
        <HistorySkeleton />
      ) : coupons.length === 0 ? (
        <EmptyState
          title={filtered ? t.noMatchTitle : t.emptyTitle}
          action={
            filtered ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  list.setSearchText('')
                  update({ search: '', status: '' })
                }}
              >
                {t.noMatchAction}
              </Button>
            ) : (
              <Button asChild variant="outline">
                <Link href="/dashboard/games">{t.emptyAction}</Link>
              </Button>
            )
          }
        >
          {filtered ? t.noMatchBody : t.emptyBody}
        </EmptyState>
      ) : (
        <div aria-busy={loading} className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
          <CouponCards {...rowProps} />
          <CouponTable {...rowProps} sort={query.sort} dir={query.dir} onSort={list.toggleSort} />
          <div className="mt-5">
            <Pagination
              pagination={data.pagination}
              onPage={(page) => update({ page })}
              onPageSize={(pageSize) => update({ pageSize })}
              lang={lang}
            />
          </div>
        </div>
      )}

      {confirming && (
        <Modal
          title={confirming.kind === 'redeem' ? t.redeemTitle : t.revokeTitle}
          lang={lang}
          onClose={() => setConfirming(null)}
          footer={
            <>
              <Button type="button" variant="outline" onClick={() => setConfirming(null)}>
                {t.back}
              </Button>
              <Button
                type="button"
                variant={confirming.kind === 'redeem' ? 'default' : 'destructive'}
                onClick={() => runAction(confirming)}
              >
                {confirming.kind === 'redeem' ? t.redeem : t.revoke}
              </Button>
            </>
          }
        >
          <p className="text-muted-foreground">{confirming.kind === 'redeem' ? t.redeemBody : t.revokeBody}</p>
          <div className="mt-4 space-y-3 rounded-xl bg-secondary p-4">
            <div>
              <p className="font-display text-xl font-bold">{confirming.coupon.prizeName}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                <span className="font-mono font-semibold text-foreground">{confirming.coupon.code}</span>
                {', '}
                {confirming.coupon.playerName ?? confirming.coupon.playerEmail ?? t.anonymous}
              </p>
            </div>
            {confirming.kind === 'redeem' && (
              <ConditionList conditions={confirming.coupon.redemptionConditions} lang={lang} />
            )}
          </div>
        </Modal>
      )}
      {toast}
    </section>
  )
}

function StatLine({ stats }: { stats: CouponStats | null }) {
  const { lang } = useApp()
  const t = COUPONS_TEXT[lang]
  const figures = [
    { value: stats ? formatNumber(stats.active, lang) : null, label: t.statActive },
    { value: stats ? formatNumber(stats.redeemedThisWeek, lang) : null, label: t.statWeek },
    { value: stats ? `${stats.redemptionRate} %` : null, label: t.statRate },
  ]
  return (
    <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-muted-foreground">
      {figures.map((figure) => (
        <li key={figure.label}>
          <span className="font-semibold tabular-nums text-foreground">{figure.value ?? '–'}</span> {figure.label}
        </li>
      ))}
    </ul>
  )
}
