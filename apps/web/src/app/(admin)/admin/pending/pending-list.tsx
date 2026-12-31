'use client'

import { Button } from '@winandwin/ui'
import type { AdminUserRow } from '@/lib/admin-api'
import { formatRelative } from '@/app/(dashboard)/dashboard/coupons/_ui/format'
import { useAdmin } from '../../admin-lang-context'
import { PENDING_TEXT } from './text'

/** Rows of accounts to approve; used here and on the overview. */
export function PendingList({
  users,
  activatingId,
  onActivate,
}: { users: AdminUserRow[]; activatingId: string | null; onActivate: (user: AdminUserRow) => void }) {
  const { txt, lang } = useAdmin()
  const t = PENDING_TEXT[lang]
  return (
    <ul className="divide-y divide-border">
      {users.map((user) => (
        <li key={user.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <p className="font-semibold">
              {user.merchantName ?? t.noBusiness}
              {user.merchantCategory && (
                <span className="font-normal text-muted-foreground">
                  , {(txt.categories[user.merchantCategory] ?? user.merchantCategory).toLowerCase()}
                </span>
              )}
            </p>
            <p className="break-words text-sm text-muted-foreground">
              {[user.name, user.email].filter(Boolean).join(', ')}, {t.signedUp} {formatRelative(user.createdAt, lang)}
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="ghost" className="max-sm:h-11">
              <a href={`mailto:${user.email}?subject=${encodeURIComponent(t.mailSubject)}`}>{t.write}</a>
            </Button>
            <Button
              type="button"
              variant="ink"
              disabled={activatingId === user.id}
              onClick={() => onActivate(user)}
              className="max-sm:h-11 max-sm:flex-1"
            >
              {activatingId === user.id ? t.approving : t.approve}
            </Button>
          </div>
        </li>
      ))}
    </ul>
  )
}
