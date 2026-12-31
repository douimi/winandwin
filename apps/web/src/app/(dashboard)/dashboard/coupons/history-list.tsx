import { Button } from '@winandwin/ui'
import Link from 'next/link'
import type { CouponSortField, CouponWithDetails } from '@/lib/api'
import { couponState } from './_ui/coupon'
import { formatDate } from './_ui/format'
import { SortHeader } from './_ui/list-controls'
import type { Lang } from './_ui/text'
import { CouponPill, Ticket } from './_ui/ticket'
import type { RowAction } from './history'
import type { CouponsText } from './text'

interface ListProps {
  coupons: CouponWithDetails[]
  busyId: string | null
  onAction: (action: RowAction) => void
  t: CouponsText
  lang: Lang
}

function Customer({ coupon, t }: { coupon: CouponWithDetails; t: CouponsText }) {
  const name = coupon.playerName ?? coupon.playerEmail
  if (!name) return <span className="text-muted-foreground">{t.anonymous}</span>
  if (!coupon.playerId) return <span className="font-medium">{name}</span>
  return (
    <Link
      href={`/dashboard/players/${coupon.playerId}`}
      className="font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
    >
      {name}
    </Link>
  )
}

function RowActions({ coupon, busyId, onAction, t }: Omit<ListProps, 'coupons' | 'lang'> & { coupon: CouponWithDetails }) {
  const busy = busyId === coupon.id
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={() => onAction({ kind: 'redeem', coupon })}
        aria-label={`${t.rowRedeem} ${coupon.code}`}
        className="max-lg:h-11 max-lg:flex-1"
      >
        {t.rowRedeem}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={busy}
        onClick={() => onAction({ kind: 'revoke', coupon })}
        aria-label={`${t.rowRevoke} ${coupon.code}`}
        className="text-muted-foreground hover:text-destructive max-lg:h-11"
      >
        {t.rowRevoke}
      </Button>
    </>
  )
}

function isOpen(coupon: CouponWithDetails) {
  const state = couponState(coupon)
  return state === 'ready' || state === 'early'
}

/** Phones and tablets: each coupon is a ticket. */
export function CouponCards({ coupons, busyId, onAction, t, lang }: ListProps) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:hidden">
      {coupons.map((coupon) => {
        const state = couponState(coupon)
        return (
          <li key={coupon.id}>
            <Ticket
              stub={
                <div className="space-y-3 px-5 py-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-base font-bold tracking-wide">{coupon.code}</span>
                    <span className="min-w-0 truncate text-[15px]">
                      <Customer coupon={coupon} t={t} />
                    </span>
                  </div>
                  {isOpen(coupon) && (
                    <div className="flex gap-2">
                      <RowActions coupon={coupon} busyId={busyId} onAction={onAction} t={t} />
                    </div>
                  )}
                </div>
              }
            >
              <div className="px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-display text-lg font-bold leading-snug">{coupon.prizeName}</p>
                  <CouponPill state={state} lang={lang} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {state === 'used' && coupon.redeemedAt
                    ? `${t.redeemedAt} ${formatDate(coupon.redeemedAt, lang)}`
                    : state === 'early'
                      ? `${t.validFrom} ${formatDate(coupon.validFrom, lang)}`
                      : `${t.validUntil} ${formatDate(coupon.validUntil, lang)}`}
                </p>
              </div>
            </Ticket>
          </li>
        )
      })}
    </ul>
  )
}

export function CouponTable({
  coupons,
  busyId,
  onAction,
  t,
  lang,
  sort,
  dir,
  onSort,
}: ListProps & { sort: CouponSortField; dir: 'asc' | 'desc'; onSort: (field: CouponSortField) => void }) {
  const columns: { field: CouponSortField; label: string }[] = [
    { field: 'code', label: t.code },
    { field: 'prizeName', label: t.prize },
    { field: 'playerName', label: t.customer },
    { field: 'status', label: t.status },
    { field: 'validUntil', label: t.validUntil },
    { field: 'createdAt', label: t.createdAt },
    { field: 'redeemedAt', label: t.redeemedAt },
  ]
  return (
    <div className="hidden overflow-x-auto rounded-xl border border-border bg-card lg:block">
      <table className="w-full text-sm">
        <thead className="border-b border-border">
          <tr className="[&>th:first-child]:pl-5">
            {columns.map((column) => (
              <SortHeader
                key={column.field}
                active={sort === column.field}
                dir={dir}
                onSort={() => onSort(column.field)}
              >
                {column.label}
              </SortHeader>
            ))}
            <th scope="col">
              <span className="sr-only">{t.actions}</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {coupons.map((coupon) => {
            const state = couponState(coupon)
            return (
              <tr key={coupon.id} className="h-14 transition-colors hover:bg-background [&>td:first-child]:pl-5 [&>td]:px-3 [&>td]:py-2">
                <td className="font-mono font-semibold">{coupon.code}</td>
                <td className="max-w-52">{coupon.prizeName}</td>
                <td className="max-w-52 truncate" title={coupon.playerEmail ?? undefined}>
                  <Customer coupon={coupon} t={t} />
                </td>
                <td>
                  <CouponPill state={state} lang={lang} />
                </td>
                <td className="whitespace-nowrap tabular-nums text-muted-foreground">
                  {formatDate(coupon.validUntil, lang)}
                  {state === 'early' && (
                    <span className="block text-xs text-warning">
                      {t.from} {formatDate(coupon.validFrom, lang)}
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap tabular-nums text-muted-foreground">
                  {formatDate(coupon.createdAt, lang)}
                </td>
                <td className="whitespace-nowrap tabular-nums text-muted-foreground">
                  {coupon.redeemedAt ? formatDate(coupon.redeemedAt, lang) : '–'}
                </td>
                <td className="whitespace-nowrap text-right">
                  {isOpen(coupon) && <RowActions coupon={coupon} busyId={busyId} onAction={onAction} t={t} />}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function HistorySkeleton() {
  return (
    <div aria-hidden="true">
      <div className="grid gap-3 sm:grid-cols-2 lg:hidden">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="skeleton h-40" />
        ))}
      </div>
      <div className="hidden divide-y divide-border rounded-xl border border-border bg-card lg:block">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <div key={n} className="flex h-14 items-center gap-8 px-5">
            <div className="skeleton h-4 w-24" />
            <div className="skeleton h-4 w-40" />
            <div className="skeleton h-4 w-32" />
            <div className="skeleton h-5 w-20" />
          </div>
        ))}
      </div>
    </div>
  )
}
