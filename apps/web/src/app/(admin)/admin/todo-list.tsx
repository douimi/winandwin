'use client'

import { Button } from '@winandwin/ui'
import { ChevronRight, CircleCheck, Gauge, Inbox, type LucideIcon, Moon, UserCheck } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { AdminMerchantRow, AdminUserRow } from '@/lib/admin-api'
import { formatRelative } from '../../(dashboard)/dashboard/coupons/_ui/format'
import { useAdmin } from '../admin-lang-context'
import { isInactive, isNearLimit, usagePercent } from './_ui/merchant-health'
import { Panel } from './_ui/panel'
import { Usage } from './_ui/usage'
import type { ContactRequest } from './contacts/use-contacts'
import { PendingList } from './pending/pending-list'
import { OVERVIEW_TEXT } from './text'

const SHOWN = 3
const ROW_LINK =
  'flex min-h-14 items-center gap-4 px-5 py-3 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring'

/** The founder's inbox: people waiting first, then shops that need a nudge. */
export function TodoList({
  pendingUsers,
  activatingId,
  onActivate,
  contacts,
  merchants,
  incomplete,
}: {
  pendingUsers: AdminUserRow[] | null
  activatingId: string | null
  onActivate: (user: AdminUserRow) => void
  contacts: ContactRequest[] | null
  merchants: AdminMerchantRow[] | null
  incomplete: boolean
}) {
  const { txt, lang } = useAdmin()
  const t = OVERVIEW_TEXT[lang]

  if (!pendingUsers || !contacts || !merchants) {
    return incomplete ? <div /> : <div aria-hidden="true" className="skeleton h-[28rem] rounded-xl" />
  }

  const newContacts = contacts.filter((contact) => contact.status === 'new')
  const nearLimit = merchants
    .filter(isNearLimit)
    .sort((a, b) => (usagePercent(b) ?? 0) - (usagePercent(a) ?? 0))
  const inactive = merchants.filter(isInactive)
  const total = pendingUsers.length + newContacts.length + nearLimit.length + inactive.length

  if (total === 0) {
    return (
      <Panel title={t.todo}>
        <div className="flex items-center gap-4 px-5 py-10">
          <CircleCheck aria-hidden="true" className="size-10 shrink-0 text-success" />
          <div>
            <p className="font-display text-xl font-bold">{t.allDone}</p>
            <p className="text-[15px] text-muted-foreground">{t.allDoneBody}</p>
          </div>
        </div>
      </Panel>
    )
  }

  return (
    <Panel title={t.todo} count={total}>
      <Group Icon={UserCheck} color="bg-raspberry text-foreground" title={t.pending} count={pendingUsers.length} href="/admin/pending">
        <PendingList users={pendingUsers.slice(0, SHOWN)} activatingId={activatingId} onActivate={onActivate} />
      </Group>

      <Group Icon={Inbox} color="bg-azure text-white" title={t.contacts} count={newContacts.length} href="/admin/contacts">
        <ul className="divide-y divide-border">
          {newContacts.slice(0, SHOWN).map((contact) => (
            <li key={contact.id} className="flex items-center gap-4 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">
                  {contact.business_name}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {contact.contact_name}, {formatRelative(contact.created_at, lang)}
                </p>
                {contact.message && <p className="truncate text-sm">{contact.message}</p>}
              </div>
              <Button asChild variant="outline" className="max-sm:h-11">
                <a href={`mailto:${contact.email}?subject=${encodeURIComponent(t.mailSubject)}`}>{t.reply}</a>
              </Button>
            </li>
          ))}
        </ul>
      </Group>

      <Group Icon={Gauge} color="bg-amber text-foreground" title={t.nearLimit} count={nearLimit.length} href="/admin/merchants?show=limit">
        <ul className="divide-y divide-border">
          {nearLimit.slice(0, SHOWN).map((merchant) => (
            <li key={merchant.id}>
              <Link href={`/admin/merchants/${merchant.id}`} className={ROW_LINK}>
                <span className="min-w-0 flex-1 truncate font-semibold">{merchant.name}</span>
                <Usage {...merchant} txt={txt} lang={lang} className="w-40 sm:w-56" />
              </Link>
            </li>
          ))}
        </ul>
      </Group>

      <Group Icon={Moon} color="bg-secondary text-foreground" title={t.inactive} count={inactive.length} href="/admin/merchants?show=inactive">
        <ul className="divide-y divide-border">
          {inactive.slice(0, SHOWN).map((merchant) => (
            <li key={merchant.id}>
              <Link href={`/admin/merchants/${merchant.id}`} className={ROW_LINK}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{merchant.name}</span>
                  <span className="block text-sm text-muted-foreground">
                    {merchant.totalGamesPlayed === 0 ? t.neverPlayed : t.silentMonth}, {t.joined}{' '}
                    {formatRelative(merchant.createdAt, lang)}
                  </span>
                </span>
                <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      </Group>
    </Panel>
  )
}

function Group({
  Icon,
  color,
  title,
  count,
  href,
  children,
}: { Icon: LucideIcon; color: string; title: string; count: number; href: string; children: ReactNode }) {
  const { lang } = useAdmin()
  if (count === 0) return null
  return (
    <section className="border-b border-border last:border-0">
      <h3 className="flex items-center gap-3 px-5 pb-1 pt-4 text-base">
        <span aria-hidden="true" className={`inline-flex size-7 items-center justify-center rounded-md ${color}`}>
          <Icon className="size-4" />
        </span>
        {title}
      </h3>
      {children}
      {count > SHOWN && (
        <Link
          href={href}
          className="flex min-h-11 items-center gap-1 px-5 pb-2 text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          {OVERVIEW_TEXT[lang].seeAll} {count}
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      )}
    </section>
  )
}
