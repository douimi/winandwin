import { Button } from '@winandwin/ui'
import { ArrowRight, Mail, Phone } from 'lucide-react'
import { formatRelative } from '@/app/(dashboard)/dashboard/coupons/_ui/format'
import { SelectField } from '@/app/(dashboard)/dashboard/coupons/_ui/list-controls'
import type { AdminText, Lang } from '../../admin-text'
import type { ContactsText } from './text'
import { CONTACT_STATUSES, type ContactRequest, type ContactStatus } from './use-contacts'

const NEXT_STATUS: Partial<Record<ContactStatus, ContactStatus>> = { new: 'contacted', contacted: 'converted' }

export function ContactCard({
  contact,
  busy,
  onMove,
  t,
  txt,
  lang,
}: {
  contact: ContactRequest
  busy: boolean
  onMove: (status: ContactStatus) => void
  t: ContactsText
  txt: AdminText
  lang: Lang
}) {
  const next = NEXT_STATUS[contact.status]
  const type = contact.business_type
  return (
    <article className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 break-words text-lg leading-tight">{contact.business_name}</h3>
        <span className="shrink-0 whitespace-nowrap text-sm text-muted-foreground">
          {formatRelative(contact.created_at, lang)}
        </span>
      </div>
      <p className="mt-0.5 text-[15px]">
        {contact.contact_name}
        {type && <span className="text-muted-foreground">, {(txt.categories[type] ?? type).toLowerCase()}</span>}
      </p>
      {contact.message && (
        <p className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-background px-3 py-2.5 text-[15px]">
          {contact.message}
        </p>
      )}
      <div className="mt-2 text-sm font-medium">
        <a
          href={`mailto:${contact.email}?subject=${encodeURIComponent(t.mailSubject)}`}
          className="flex min-h-11 items-center gap-2 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring sm:min-h-8"
        >
          <Mail aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate">{contact.email}</span>
        </a>
        {contact.phone && (
          <a
            href={`tel:${contact.phone}`}
            className="flex min-h-11 items-center gap-2 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring sm:min-h-8"
          >
            <Phone aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            {contact.phone}
          </a>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {next && (
          <Button type="button" variant="outline" disabled={busy} onClick={() => onMove(next)} className="flex-auto px-3 max-sm:h-11">
            {t.next[contact.status]}
            <ArrowRight />
          </Button>
        )}
        <SelectField
          label={`${t.statusLabel}, ${contact.business_name}`}
          value={contact.status}
          options={CONTACT_STATUSES.map((status) => ({ value: status, label: t.statuses[status] }))}
          onChange={onMove}
          disabled={busy}
          className="flex-auto"
        />
      </div>
    </article>
  )
}
