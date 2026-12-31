'use client'

import { cn } from '@winandwin/ui'
import {
  ArrowUpRight,
  BarChart3,
  Gamepad2,
  Hand,
  House,
  LogOut,
  type LucideIcon,
  Menu,
  Settings,
  Shield,
  Ticket,
  Users,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { type ReactNode, useState } from 'react'
import { Segmented } from '@/components/app-ui'
import { Logo, LogoMark } from '@/components/logo'
import { signOut } from '@/lib/auth-client'
import { useApp } from '@/lib/i18n/app-lang-context'
import type { Lang } from '@/lib/i18n/app-text'
import { getPlayerUrl } from '@/lib/player-url'
import { Modal } from './modal'
import { SHELL_TEXT, type ShellText } from './shell-text'

interface DashboardShellProps {
  user: { id: string; name: string; email: string; image?: string | null }
  merchantName?: string
  merchantSlug?: string
  merchantTier?: string
  isAdmin?: boolean
  children: ReactNode
}

interface NavItem {
  href: string
  label: 'home' | 'games' | 'coupons' | 'players' | 'stats' | 'actions' | 'settings'
  Icon: LucideIcon
}

// The first four fit the phone's bottom bar; the others go under "Plus"
const DAILY: NavItem[] = [
  { href: '/dashboard', label: 'home', Icon: House },
  { href: '/dashboard/games', label: 'games', Icon: Gamepad2 },
  { href: '/dashboard/coupons', label: 'coupons', Icon: Ticket },
  { href: '/dashboard/players', label: 'players', Icon: Users },
]
const OTHERS: NavItem[] = [
  { href: '/dashboard/analytics', label: 'stats', Icon: BarChart3 },
  { href: '/dashboard/ctas', label: 'actions', Icon: Hand },
  { href: '/dashboard/settings', label: 'settings', Icon: Settings },
]

// Pages with their own bottom bar on phones
const FOCUSED_PAGES = ['/dashboard/games/new']

function isCurrent(pathname: string, href: string) {
  return href === '/dashboard' ? pathname === href : pathname.startsWith(href)
}

export function DashboardShell(props: DashboardShellProps) {
  const { merchantName, merchantSlug, children } = props
  const { lang } = useApp()
  const t = SHELL_TEXT[lang]
  const pathname = usePathname()
  const [moreOpen, setMoreOpen] = useState(false)
  const focused = FOCUSED_PAGES.includes(pathname)

  return (
    <div className="min-h-screen bg-background lg:flex">
      <a
        href="#content"
        className="sr-only z-50 rounded-lg bg-foreground px-4 py-3 font-semibold text-background focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t.skip}
      </a>

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-border bg-card px-3 py-5 lg:flex">
        <Link href="/dashboard" className="w-fit rounded-md px-3">
          <Logo className="h-11" priority />
        </Link>
        <nav aria-label={t.nav} className="mt-6 space-y-0.5">
          {[...DAILY, ...OTHERS].map((item) => (
            <SideLink key={item.href} item={item} t={t} current={isCurrent(pathname, item.href)} />
          ))}
        </nav>
        <div className="mt-auto pt-8">
          <AccountLinks {...props} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-card px-4 lg:hidden">
          <Link href="/dashboard" className="shrink-0">
            <LogoMark className="h-8" />
          </Link>
          <p className="min-w-0 flex-1 truncate font-display font-bold">{merchantName}</p>
          {merchantSlug && (
            <a
              href={getPlayerUrl(merchantSlug)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.customerPage}
              className="-mr-2 flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary"
            >
              <ArrowUpRight className="size-5" />
            </a>
          )}
        </header>

        <main
          id="content"
          className={cn(
            'mx-auto w-full max-w-[1240px] flex-1 px-4 pt-6 sm:px-6 lg:px-10 lg:pt-10',
            focused ? 'xl:pb-16' : 'pb-28 lg:pb-16',
          )}
        >
          {children}
        </main>
      </div>

      {!focused && (
        <nav
          aria-label={t.nav}
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          {DAILY.map((item) => {
            const current = isCurrent(pathname, item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current ? 'page' : undefined}
                className={tabClass(current)}
              >
                <TabIcon Icon={item.Icon} current={current} />
                {t[item.label]}
              </Link>
            )
          })}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => setMoreOpen(true)}
            className={tabClass(OTHERS.some((item) => isCurrent(pathname, item.href)))}
          >
            <TabIcon Icon={Menu} current={OTHERS.some((item) => isCurrent(pathname, item.href))} />
            {t.more}
          </button>
        </nav>
      )}

      <Modal title={merchantName ?? t.more} open={moreOpen} onClose={() => setMoreOpen(false)}>
        {/* Any link followed from here closes the sheet */}
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: links fire click from the keyboard too */}
        <div onClick={(e) => (e.target as HTMLElement).closest('a') && setMoreOpen(false)}>
          <nav aria-label={t.more} className="-mx-3 space-y-0.5">
            {OTHERS.map((item) => (
              <SideLink key={item.href} item={item} t={t} current={isCurrent(pathname, item.href)} />
            ))}
          </nav>
          <div className="-mx-3 mt-4">
            <AccountLinks {...props} />
          </div>
        </div>
      </Modal>
    </div>
  )
}

function tabClass(current: boolean) {
  return cn(
    'flex h-16 flex-col items-center justify-center gap-0.5 text-xs font-semibold',
    current ? 'text-foreground' : 'text-muted-foreground',
  )
}

function TabIcon({ Icon, current }: { Icon: LucideIcon; current: boolean }) {
  return (
    <span className={cn('flex h-7 w-12 items-center justify-center rounded-full', current && 'bg-accent text-accent-foreground')}>
      <Icon aria-hidden="true" className="size-5" />
    </span>
  )
}

const ROW =
  'flex h-11 w-full items-center gap-3 rounded-lg px-3 text-[15px] font-medium transition-colors [&_svg]:size-[18px] [&_svg]:shrink-0'
const QUIET_ROW = cn(ROW, 'text-muted-foreground hover:bg-secondary hover:text-foreground')

function SideLink({ item, t, current }: { item: NavItem; t: ShellText; current: boolean }) {
  return (
    <Link
      href={item.href}
      aria-current={current ? 'page' : undefined}
      className={current ? cn(ROW, 'bg-accent font-semibold text-accent-foreground') : QUIET_ROW}
    >
      <item.Icon aria-hidden="true" />
      {t[item.label]}
    </Link>
  )
}

/** Shop, plan, language and account: the end of the sidebar and of the phone sheet. */
function AccountLinks({ user, merchantName, merchantSlug, merchantTier, isAdmin }: DashboardShellProps) {
  const { lang, setLang, txt } = useApp()
  const t = SHELL_TEXT[lang]
  const [leaving, setLeaving] = useState(false)

  const tiers: Record<string, string> = {
    free: txt.shellTierFree,
    starter: txt.shellTierStarter,
    pro: txt.shellTierPro,
    enterprise: txt.shellTierEnterprise,
  }

  function leave() {
    setLeaving(true)
    signOut({
      fetchOptions: {
        onSuccess: () => window.location.assign('/sign-in'),
        onError: () => setLeaving(false),
      },
    })
  }

  return (
    <div className="space-y-0.5">
      {merchantSlug && (
        <a href={getPlayerUrl(merchantSlug)} target="_blank" rel="noopener noreferrer" className={QUIET_ROW}>
          <ArrowUpRight aria-hidden="true" />
          {t.customerPage}
        </a>
      )}
      {isAdmin && (
        <Link href="/admin" className={QUIET_ROW}>
          <Shield aria-hidden="true" />
          {t.admin}
        </Link>
      )}
      <button type="button" onClick={leave} disabled={leaving} className={QUIET_ROW}>
        <LogOut aria-hidden="true" />
        {leaving ? t.signingOut : t.signOut}
      </button>

      <div className="mx-3 border-t border-border pb-1 pt-4">
        <p className="truncate font-semibold">{merchantName ?? user.name}</p>
        <p className="truncate text-[13px] text-muted-foreground">{user.email}</p>
        {merchantTier && (
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            {t.plan(tiers[merchantTier] ?? merchantTier)}
            {merchantTier !== 'enterprise' && (
              <>
                {' · '}
                <Link
                  href="/dashboard/upgrade"
                  className="font-semibold text-foreground underline decoration-input underline-offset-4 hover:decoration-foreground max-lg:inline-flex max-lg:min-h-11 max-lg:items-center"
                >
                  {t.changePlan}
                </Link>
              </>
            )}
          </p>
        )}
        <div className="mt-3">
          <Segmented<Lang>
            label={t.language}
            value={lang}
            onChange={setLang}
            options={[
              { value: 'fr', label: 'Français' },
              { value: 'en', label: 'English' },
            ]}
          />
        </div>
      </div>
    </div>
  )
}
