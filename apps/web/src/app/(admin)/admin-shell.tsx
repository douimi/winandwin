'use client'

import { cn } from '@winandwin/ui'
import {
  Inbox,
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Menu,
  Settings,
  Store,
  UserCheck,
  Undo2,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Logo, LogoMark } from '@/components/logo'
import { signOut } from '@/lib/auth-client'
import { AdminLanguageToggle, useAdmin } from './admin-lang-context'
import type { AdminText } from './admin-text'
import { NotificationBell } from './notification-bell'
import { type NotificationCounts, useNotificationCounts } from './use-notification-counts'

interface AdminShellProps {
  user: { id: string; name: string; email: string; image?: string | null }
  children: ReactNode
}

interface NavItem {
  href: string
  label: 'overview' | 'merchants' | 'pending' | 'contacts' | 'settings'
  Icon: LucideIcon
  count?: keyof NotificationCounts
}

const NAV: NavItem[] = [
  { href: '/admin', label: 'overview', Icon: LayoutDashboard },
  { href: '/admin/merchants', label: 'merchants', Icon: Store },
  { href: '/admin/pending', label: 'pending', Icon: UserCheck, count: 'pendingUsers' },
  { href: '/admin/contacts', label: 'contacts', Icon: Inbox, count: 'newContacts' },
  { href: '/admin/settings', label: 'settings', Icon: Settings },
]

const ROW =
  'flex h-11 w-full items-center gap-3 rounded-lg px-3 text-[15px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-[18px] [&_svg]:shrink-0'
const QUIET_ROW = cn(ROW, 'text-muted-foreground hover:bg-secondary hover:text-foreground')

export function AdminShell({ user, children }: AdminShellProps) {
  const { txt } = useAdmin()
  const counts = useNotificationCounts()
  const [menuOpen, setMenuOpen] = useState(false)

  const sidebar = (
    <>
      <NavLinks counts={counts} txt={txt} />
      <Account user={user} txt={txt} />
    </>
  )

  return (
    <div className="min-h-screen bg-background lg:flex">
      <a
        href="#content"
        className="sr-only z-50 rounded-lg bg-foreground px-4 py-3 font-semibold text-background focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {txt.skip}
      </a>

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-border bg-card px-3 py-5 lg:flex">
        <Link href="/admin" className="w-fit rounded-md px-3">
          <Logo className="h-11" priority />
        </Link>
        <p className="mt-3 px-3 text-sm font-semibold">{txt.admin}</p>
        {sidebar}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-card px-4 lg:hidden">
          <Link href="/admin" className="shrink-0">
            <LogoMark className="h-8" />
          </Link>
          <p className="min-w-0 flex-1 truncate font-display font-bold">{txt.admin}</p>
          <NotificationBell counts={counts} />
          <button
            type="button"
            aria-label={txt.menu}
            aria-haspopup="dialog"
            onClick={() => setMenuOpen(true)}
            className="-mr-2 flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary"
          >
            <Menu className="size-5" />
          </button>
        </header>

        <main
          id="content"
          className="relative mx-auto w-full max-w-[1240px] flex-1 px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-10"
        >
          {children}
        </main>
      </div>

      {menuOpen && (
        <PhoneMenu title={txt.menu} closeLabel={txt.close} onClose={() => setMenuOpen(false)}>
          {sidebar}
        </PhoneMenu>
      )}
    </div>
  )
}

function NavLinks({ counts, txt }: { counts: NotificationCounts; txt: AdminText }) {
  const pathname = usePathname()
  return (
    <nav aria-label={txt.mainNav} className="mt-4 space-y-0.5">
      {NAV.map((item) => {
        const current = item.href === '/admin' ? pathname === item.href : pathname.startsWith(item.href)
        const count = item.count ? counts[item.count] : 0
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? 'page' : undefined}
            className={current ? cn(ROW, 'bg-accent font-semibold text-accent-foreground') : QUIET_ROW}
          >
            <item.Icon aria-hidden="true" />
            <span className="flex-1">{txt[item.label]}</span>
            {count > 0 && (
              <span className="min-w-6 rounded-full bg-primary px-1.5 text-center text-xs font-bold leading-6 tabular-nums text-primary-foreground">
                {count > 99 ? '99+' : count}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}

function Account({ user, txt }: { user: AdminShellProps['user']; txt: AdminText }) {
  return (
    <div className="mt-auto space-y-0.5 pt-8">
      <Link href="/dashboard" className={QUIET_ROW}>
        <Undo2 aria-hidden="true" />
        {txt.backToDashboard}
      </Link>
      <button
        type="button"
        onClick={() => signOut({ fetchOptions: { onSuccess: () => window.location.assign('/sign-in') } })}
        className={QUIET_ROW}
      >
        <LogOut aria-hidden="true" />
        {txt.signOut}
      </button>
      <div className="mx-3 border-t border-border pb-1 pt-4">
        <p className="truncate font-semibold">{user.name}</p>
        <p className="truncate text-[13px] text-muted-foreground">{user.email}</p>
        <div className="mt-3">
          <AdminLanguageToggle />
        </div>
      </div>
    </div>
  )
}

function PhoneMenu({
  title,
  closeLabel,
  onClose,
  children,
}: { title: string; closeLabel: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: links fire click from the keyboard too, Escape closes
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={onClose}
      onClick={(event) => {
        const target = event.target as HTMLElement
        if (target === ref.current || target.closest('a')) onClose()
      }}
      className="mb-0 mt-auto max-h-[92dvh] w-full max-w-full translate-y-0 rounded-t-2xl bg-card text-foreground shadow-lg transition-transform duration-200 ease-out backdrop:bg-foreground/50 starting:translate-y-6"
    >
      <div className="px-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3">
        <div className="flex items-center justify-between pl-3">
          <p className="font-display text-xl font-bold">{title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary"
          >
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
