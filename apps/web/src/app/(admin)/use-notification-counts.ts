'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { fetchAdminNotificationCounts } from '@/lib/admin-api'

const POLL_INTERVAL_MS = 30_000

export interface NotificationCounts {
  pendingUsers: number
  newContacts: number
}

/** Pending sign-ups and new requests: every 30 s while the tab is visible, and on each page change. */
export function useNotificationCounts(): NotificationCounts {
  const pathname = usePathname()
  const [counts, setCounts] = useState<NotificationCounts>({ pendingUsers: 0, newContacts: 0 })

  // biome-ignore lint/correctness/useExhaustiveDependencies: the page may just have changed the counts
  useEffect(() => {
    let stopped = false
    function load() {
      if (document.hidden) return
      fetchAdminNotificationCounts().then(
        (next) => {
          if (!stopped) setCounts(next)
        },
        // Keep the last known counts: the next round tries again
        () => {},
      )
    }
    load()
    const timer = setInterval(load, POLL_INTERVAL_MS)
    window.addEventListener('admin-counts-changed', load)
    return () => {
      stopped = true
      clearInterval(timer)
      window.removeEventListener('admin-counts-changed', load)
    }
  }, [pathname])

  return counts
}

/** Call after approving an account or moving a request, so the badges follow at once. */
export function refreshNotificationCounts() {
  window.dispatchEvent(new Event('admin-counts-changed'))
}
