'use client'

import { EmptyState, PageHeader } from '@/components/app-ui'
import type { AdminUserRow } from '@/lib/admin-api'
import { LoadError } from '@/app/(dashboard)/dashboard/coupons/_ui/list-controls'
import { useToast } from '@/app/(dashboard)/dashboard/coupons/_ui/toast'
import { useAdmin } from '../../admin-lang-context'
import { PendingList } from './pending-list'
import { PENDING_TEXT } from './text'
import { usePendingUsers } from './use-pending-users'

export default function AdminPendingPage() {
  const { txt, lang } = useAdmin()
  const t = PENDING_TEXT[lang]
  const { users, failed, load, activate, activatingId } = usePendingUsers()
  const { toast, notify } = useToast(lang)

  async function handleActivate(user: AdminUserRow) {
    try {
      await activate(user)
      notify('success', `${user.name || user.email} ${t.approved}`)
    } catch {
      notify('error', txt.actionFailed)
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader title={t.title} description={t.description} />
      {failed ? (
        <LoadError onRetry={load} lang={lang} />
      ) : !users ? (
        <div aria-hidden="true" className="skeleton h-48 rounded-xl" />
      ) : users.length === 0 ? (
        <EmptyState title={t.emptyTitle}>{t.emptyBody}</EmptyState>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <PendingList users={users} activatingId={activatingId} onActivate={handleActivate} />
        </div>
      )}
      {toast}
    </div>
  )
}
