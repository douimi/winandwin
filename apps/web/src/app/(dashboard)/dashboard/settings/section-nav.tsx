'use client'

import { cn } from '@winandwin/ui'
import { KeyRound, Palette, QrCode, Scale, Store, UserRound, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { SECTIONS, type SectionKey } from './model'
import type { SettingsText } from './text'

const ICONS: Record<SectionKey, LucideIcon> = {
  business: Store,
  appearance: Palette,
  rules: Scale,
  pin: KeyRound,
  qr: QrCode,
  account: UserRound,
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  window.addEventListener('popstate', onChange)
  return () => {
    window.removeEventListener('hashchange', onChange)
    window.removeEventListener('popstate', onChange)
  }
}

/** Through pushState so the Next router knows the hash too: a refresh would otherwise drop it. */
export function openSection(key: SectionKey) {
  window.history.pushState(null, '', `#${key}`)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

/** The open section lives in the address (#rules), so it can be linked and the back button works. */
export function useSection(): SectionKey {
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash.slice(1),
    () => '',
  )
  return SECTIONS.find((key) => key === hash) ?? 'business'
}

export function SectionNav({
  current,
  text,
  marks,
}: { current: SectionKey; text: SettingsText; marks: Partial<Record<SectionKey, string>> }) {
  const list = useRef<HTMLUListElement>(null)

  // On phones the tabs scroll sideways: bring the open one into view
  useEffect(() => {
    const link = list.current?.querySelector<HTMLElement>(`[href="#${current}"]`)
    if (link && list.current) list.current.scrollLeft = link.offsetLeft - 48
  }, [current])

  return (
    <nav aria-label={text.navLabel} className="min-w-0 lg:sticky lg:top-24 lg:self-start">
      <ul
        ref={list}
        className="relative -mx-4 flex gap-1 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-col lg:px-0"
      >
        {SECTIONS.map((key) => {
          const Icon = ICONS[key]
          const active = key === current
          return (
            <li key={key} className="shrink-0">
              <a
                href={`#${key}`}
                aria-current={active ? 'page' : undefined}
                onClick={(event) => {
                  if (event.ctrlKey || event.metaKey || event.shiftKey) return
                  event.preventDefault()
                  openSection(key)
                }}
                className={cn(
                  'flex min-h-11 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                )}
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                <span className="flex-1">{text.sections[key]}</span>
                {marks[key] && (
                  <span className="size-2 rounded-full bg-amber" role="img" aria-label={marks[key]} title={marks[key]} />
                )}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
