'use client'

import { Button } from '@winandwin/ui'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { EmptyState, PageHeader, Segmented } from '@/components/app-ui'
import { type AdminMerchantRow, fetchAdminMerchants, updateAdminMerchant } from '@/lib/admin-api'
import { LoadError, SearchField, SelectField } from '@/app/(dashboard)/dashboard/coupons/_ui/list-controls'
import { useToast } from '@/app/(dashboard)/dashboard/coupons/_ui/toast'
import { useAdmin } from '../../admin-lang-context'
import { isInactive, isNearLimit, usagePercent } from '../_ui/merchant-health'
import { DisableDialog } from './disable-dialog'
import { MerchantList } from './merchant-list'
import { MERCHANTS_TEXT } from './text'

const FILTERS = {
  all: () => true,
  limit: isNearLimit,
  inactive: isInactive,
  disabled: (merchant: AdminMerchantRow) => merchant.disabled,
}
type Filter = keyof typeof FILTERS

const SORTS = {
  newest: (a: AdminMerchantRow, b: AdminMerchantRow) => b.createdAt.localeCompare(a.createdAt),
  plays: (a: AdminMerchantRow, b: AdminMerchantRow) => b.playsThisMonth - a.playsThisMonth,
  usage: (a: AdminMerchantRow, b: AdminMerchantRow) => (usagePercent(b) ?? -1) - (usagePercent(a) ?? -1),
  name: (a: AdminMerchantRow, b: AdminMerchantRow) => a.name.localeCompare(b.name),
}
type Sort = keyof typeof SORTS

/** Lower case, without accents: "cafe" finds "Café". */
const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')

/** The API returns every shop at once, so search, filters and sort are instant here. */
export default function AdminMerchantsPage() {
  const { txt, lang } = useAdmin()
  const t = MERCHANTS_TEXT[lang]
  const router = useRouter()
  const params = useSearchParams()
  const [search, setSearch] = useState(params.get('search') ?? '')
  const shown = params.get('show') ?? 'all'
  const [filter, setFilter] = useState<Filter>(shown in FILTERS ? (shown as Filter) : 'all')
  const [sort, setSort] = useState<Sort>('newest')
  const [merchants, setMerchants] = useState<AdminMerchantRow[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [disabling, setDisabling] = useState<AdminMerchantRow | null>(null)
  const { toast, notify } = useToast(lang)

  const load = useCallback(() => {
    setFailed(false)
    fetchAdminMerchants().then(setMerchants, () => setFailed(true))
  }, [])

  useEffect(load, [load])

  // Keep the search and filter in the address, for the back button and shared links
  useEffect(() => {
    const timer = setTimeout(() => {
      const query = new URLSearchParams()
      if (search) query.set('search', search)
      if (filter !== 'all') query.set('show', filter)
      router.replace(`/admin/merchants${query.size > 0 ? `?${query}` : ''}`, { scroll: false })
    }, 300)
    return () => clearTimeout(timer)
  }, [search, filter, router])

  const found = useMemo(() => {
    const wanted = plain(search.trim())
    return (merchants ?? []).filter((m) =>
      [m.name, m.email, m.slug].some((field) => plain(field).includes(wanted)),
    )
  }, [merchants, search])
  const visible = found.filter(FILTERS[filter]).sort(SORTS[sort])

  async function setDisabled(merchant: AdminMerchantRow, disabled: boolean) {
    setDisabling(null)
    setBusyId(merchant.id)
    try {
      await updateAdminMerchant(merchant.id, { disabled })
      setMerchants((all) => all?.map((m) => (m.id === merchant.id ? { ...m, disabled } : m)) ?? null)
      notify('success', `${merchant.name} ${disabled ? t.disabledToast : t.enabledToast}`)
    } catch {
      notify('error', txt.actionFailed)
    } finally {
      setBusyId(null)
    }
  }

  const count = (key: Filter) => (merchants ? ` (${found.filter(FILTERS[key]).length})` : '')

  return (
    <div className="space-y-6">
      <PageHeader title={t.title} description={t.description} />

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <Segmented
          label={t.filterLabel}
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: t.all + count('all') },
            { value: 'limit', label: t.nearLimit + count('limit') },
            { value: 'inactive', label: t.inactive + count('inactive') },
            { value: 'disabled', label: t.disabled + count('disabled') },
          ]}
        />
        <div className="flex flex-1 flex-col gap-3 sm:flex-row xl:justify-end">
          <SearchField
            label={t.searchLabel}
            value={search}
            onChange={setSearch}
            lang={lang}
            className="flex-1 xl:max-w-xs"
          />
          <SelectField
            label={lang === 'fr' ? 'Trier par' : 'Sort by'}
            value={sort}
            onChange={setSort}
            options={[
              { value: 'newest', label: t.sortNewest },
              { value: 'plays', label: t.sortPlays },
              { value: 'usage', label: t.sortUsage },
              { value: 'name', label: t.sortName },
            ]}
          />
        </div>
      </div>

      {failed ? (
        <LoadError onRetry={load} lang={lang} />
      ) : !merchants ? (
        <div aria-hidden="true" className="skeleton h-[28rem] rounded-xl" />
      ) : merchants.length === 0 ? (
        <EmptyState title={t.noneTitle}>{t.noneBody}</EmptyState>
      ) : visible.length === 0 ? (
        <EmptyState
          title={t.emptyTitle}
          action={
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSearch('')
                setFilter('all')
              }}
            >
              {t.showAll}
            </Button>
          }
        >
          {t.emptyBody}
        </EmptyState>
      ) : (
        <MerchantList
          merchants={visible}
          busyId={busyId}
          onToggle={(merchant, online) => (online ? setDisabled(merchant, false) : setDisabling(merchant))}
        />
      )}

      {disabling && (
        <DisableDialog
          name={disabling.name}
          onConfirm={() => setDisabled(disabling, true)}
          onClose={() => setDisabling(null)}
        />
      )}
      {toast}
    </div>
  )
}
