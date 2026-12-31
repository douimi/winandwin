'use client'

import { Button, cn } from '@winandwin/ui'
import { useState } from 'react'
import { EmptyState, PageHeader, Segmented } from '@/components/app-ui'
import { LoadError } from '@/app/(dashboard)/dashboard/coupons/_ui/list-controls'
import { useToast } from '@/app/(dashboard)/dashboard/coupons/_ui/toast'
import { useAdmin } from '../../admin-lang-context'
import { ContactCard } from './contact-card'
import { CONTACTS_TEXT } from './text'
import { CONTACT_STATUSES, type ContactRequest, type ContactStatus, useContacts } from './use-contacts'

const COLUMN_MARKS: Record<ContactStatus, string> = {
  new: 'bg-raspberry',
  contacted: 'bg-amber',
  converted: 'bg-azure',
  rejected: 'bg-input',
}

/** The pipeline: four columns side by side, one at a time below 1280px. */
export default function AdminContactsPage() {
  const { txt, lang } = useAdmin()
  const t = CONTACTS_TEXT[lang]
  const { contacts, failed, load, setStatus } = useContacts()
  const [shown, setShown] = useState<ContactStatus>('new')
  const [movingId, setMovingId] = useState<string | null>(null)
  const { toast, notify } = useToast(lang)

  async function move(contact: ContactRequest, status: ContactStatus) {
    setMovingId(contact.id)
    try {
      await setStatus(contact, status)
      notify('success', `${contact.business_name} : ${t.statuses[status].toLowerCase()}`)
    } catch {
      notify('error', txt.actionFailed)
    } finally {
      setMovingId(null)
    }
  }

  const columns = CONTACT_STATUSES.map((status) => ({
    status,
    items: (contacts ?? []).filter((contact) => contact.status === status),
  }))

  return (
    <div className="space-y-6">
      <PageHeader title={t.title} description={t.description} />
      {failed ? (
        <LoadError onRetry={load} lang={lang} />
      ) : !contacts ? (
        <div aria-hidden="true" className="grid gap-4 xl:grid-cols-4">
          {CONTACT_STATUSES.map((status) => (
            <div key={status} className="skeleton h-64 rounded-xl" />
          ))}
        </div>
      ) : contacts.length === 0 ? (
        <EmptyState title={t.emptyTitle}>{t.emptyBody}</EmptyState>
      ) : (
        <>
          <div className="xl:hidden">
            <Segmented
              label={t.statusLabel}
              value={shown}
              onChange={setShown}
              options={columns.map(({ status, items }) => ({
                value: status,
                label: `${t.statuses[status]} (${items.length})`,
              }))}
            />
          </div>
          <div className="grid items-start gap-4 xl:grid-cols-4">
            {columns.map(({ status, items }) => (
              <Column key={status} status={status} count={items.length} active={status === shown}>
                {items.map((contact) => (
                  <ContactCard
                    key={contact.id}
                    contact={contact}
                    busy={movingId === contact.id}
                    onMove={(next) => move(contact, next)}
                    t={t}
                    txt={txt}
                    lang={lang}
                  />
                ))}
              </Column>
            ))}
          </div>
        </>
      )}
      {toast}
    </div>
  )
}

const FIRST_CARDS = 8

function Column({
  status,
  count,
  active,
  children,
}: { status: ContactStatus; count: number; active: boolean; children: React.ReactNode[] }) {
  const { lang } = useAdmin()
  const t = CONTACTS_TEXT[lang]
  const [all, setAll] = useState(false)
  const hidden = all ? 0 : Math.max(0, count - FIRST_CARDS)
  return (
    <section aria-labelledby={`column-${status}`} className={cn('min-w-0', !active && 'max-xl:hidden')}>
      <h2 id={`column-${status}`} className="mb-3 flex items-center gap-2 text-base max-xl:sr-only">
        <span aria-hidden="true" className={cn('size-3 rounded-[3px]', COLUMN_MARKS[status])} />
        {t.statuses[status]}
        <span className="tabular-nums text-muted-foreground">{count}</span>
      </h2>
      <div className="grid gap-3 sm:max-xl:grid-cols-2">
        {count === 0 ? (
          <p className="rounded-xl border border-dashed border-input px-4 py-8 text-center text-[15px] text-muted-foreground">
            {t.emptyColumn}
          </p>
        ) : hidden > 0 ? (
          children.slice(0, FIRST_CARDS)
        ) : (
          children
        )}
      </div>
      {hidden > 0 && (
        <Button type="button" variant="outline" className="mt-3 h-11 w-full" onClick={() => setAll(true)}>
          {t.showMore} {hidden} {t.others}
        </Button>
      )}
    </section>
  )
}
