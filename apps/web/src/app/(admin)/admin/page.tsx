'use client'

import { Button } from '@winandwin/ui'
import { RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { PageHeader } from '@/components/app-ui'
import {
  type AdminMerchantRow,
  type AdminStats,
  type AdminUserRow,
  fetchAdminMerchants,
  fetchAdminStats,
} from '@/lib/admin-api'
import { LoadError } from '../../(dashboard)/dashboard/coupons/_ui/list-controls'
import { useToast } from '../../(dashboard)/dashboard/coupons/_ui/toast'
import { useAdmin } from '../admin-lang-context'
import { useContacts } from './contacts/use-contacts'
import { PENDING_TEXT } from './pending/text'
import { usePendingUsers } from './pending/use-pending-users'
import { LatestGames, PlatformFigures, TopMerchants } from './platform'
import { OVERVIEW_TEXT } from './text'
import { TodoList } from './todo-list'

export default function AdminOverviewPage() {
  const { txt, lang } = useAdmin()
  const t = OVERVIEW_TEXT[lang]
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [merchants, setMerchants] = useState<AdminMerchantRow[] | null>(null)
  const [failed, setFailed] = useState(false)
  const pending = usePendingUsers()
  const contacts = useContacts()
  const { toast, notify } = useToast(lang)

  const loadPlatform = useCallback(() => {
    setFailed(false)
    fetchAdminStats().then(setStats, () => setFailed(true))
    fetchAdminMerchants().then(setMerchants, () => setFailed(true))
  }, [])

  useEffect(loadPlatform, [loadPlatform])

  function refresh() {
    loadPlatform()
    pending.load()
    contacts.load()
  }

  async function handleActivate(user: AdminUserRow) {
    try {
      await pending.activate(user)
      notify('success', `${user.name || user.email} ${PENDING_TEXT[lang].approved}`)
    } catch {
      notify('error', txt.actionFailed)
    }
  }

  const anyFailed = failed || pending.failed || contacts.failed
  const today = new Date().toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.title}
        // The server may be in another time zone, on another day
        description={<span suppressHydrationWarning className="first-letter:uppercase">{today}</span>}
        actions={
          <Button type="button" variant="outline" className="max-sm:h-11" onClick={refresh}>
            <RefreshCw />
            {txt.refresh}
          </Button>
        }
      />
      {anyFailed && <LoadError onRetry={refresh} lang={lang} />}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <TodoList
          pendingUsers={pending.users}
          activatingId={pending.activatingId}
          onActivate={handleActivate}
          contacts={contacts.contacts}
          merchants={merchants}
          incomplete={anyFailed}
        />
        <PlatformFigures stats={stats} />
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <TopMerchants stats={stats} />
        <LatestGames stats={stats} />
      </div>
      {toast}
    </div>
  )
}
