'use client'

import { Bell, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useAdmin } from './admin-lang-context'
import type { NotificationCounts } from './use-notification-counts'

/** What waits for a decision, one tap from any page. On a computer the sidebar shows the same counts. */
export function NotificationBell({ counts }: { counts: NotificationCounts }) {
  const { txt } = useAdmin()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const { pendingUsers, newContacts } = counts
  const total = pendingUsers + newContacts
  const rows = [
    { count: pendingUsers, label: pendingUsers === 1 ? txt.pendingOne : txt.pendingMany, href: '/admin/pending' },
    { count: newContacts, label: newContacts === 1 ? txt.contactOne : txt.contactMany, href: '/admin/contacts' },
  ].filter((row) => row.count > 0)

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={total > 0 ? `${txt.notifications} (${total})` : txt.notifications}
        aria-expanded={open}
        className="relative flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
      >
        <Bell className="size-5" />
        {total > 0 && (
          <span
            aria-hidden="true"
            className="absolute right-0.5 top-0.5 min-w-5 rounded-full bg-primary px-1 text-center text-xs font-bold leading-5 tabular-nums text-primary-foreground"
          >
            {total > 99 ? '99+' : total}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute -right-12 top-13 z-40 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-card shadow-lg">
          <p className="border-b border-border px-4 py-3 font-display font-bold">{txt.notifications}</p>
          {rows.length === 0 ? (
            <p className="px-4 py-6 text-[15px] text-muted-foreground">{txt.nothingToDo}</p>
          ) : (
            rows.map((row) => (
              <Link
                key={row.href}
                href={row.href}
                onClick={() => setOpen(false)}
                className="flex min-h-14 items-center gap-2 border-b border-border px-4 text-[15px] transition-colors last:border-0 hover:bg-background"
              >
                <span className="flex-1">
                  <span className="font-bold tabular-nums">{row.count}</span> {row.label}
                </span>
                <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground" />
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  )
}
