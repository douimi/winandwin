'use client'

import { useCallback, useEffect, useState } from 'react'
import { type AdminUserRow, activateAdminUser, fetchAdminUsers } from '@/lib/admin-api'
import { refreshNotificationCounts } from '../../use-notification-counts'

export function usePendingUsers() {
  const [users, setUsers] = useState<AdminUserRow[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [activatingId, setActivatingId] = useState<string | null>(null)

  const load = useCallback(() => {
    setFailed(false)
    fetchAdminUsers('pending').then(setUsers, () => setFailed(true))
  }, [])

  useEffect(load, [load])

  async function activate(user: AdminUserRow) {
    setActivatingId(user.id)
    try {
      await activateAdminUser(user.id)
      setUsers((all) => all?.filter((u) => u.id !== user.id) ?? null)
      refreshNotificationCounts()
    } finally {
      setActivatingId(null)
    }
  }

  return { users, failed, load, activate, activatingId }
}
