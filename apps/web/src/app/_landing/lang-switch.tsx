'use client'

import { LANG_STORAGE_KEY } from './lang-script'
import type { Lang } from './text'

/** Links to the same page in the other language, at the section being read. */
export function LangSwitch({
  lang,
  hrefs,
  label,
}: { lang: Lang; hrefs: Record<Lang, string>; label: string }) {
  function remember(event: React.MouseEvent<HTMLAnchorElement>, next: Lang) {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next)
    } catch {
      // Storage blocked: the link still works, the choice is just not remembered
    }
    const sections = [...document.querySelectorAll<HTMLElement>('main section[id]')]
    const reading = sections.filter((section) => section.getBoundingClientRect().top < window.innerHeight / 3).pop()
    event.currentTarget.hash = reading?.id ?? ''
  }

  return (
    <div role="group" aria-label={label} className="flex items-center text-sm font-semibold">
      {(['fr', 'en'] as const).map((key) => (
        <a
          key={key}
          href={hrefs[key]}
          hrefLang={key}
          aria-current={key === lang ? 'true' : undefined}
          onClick={(event) => remember(event, key)}
          className="flex h-11 min-w-9 items-center justify-center rounded-md px-2 text-muted-foreground transition-colors hover:text-foreground aria-[current]:text-foreground aria-[current]:underline aria-[current]:decoration-primary aria-[current]:decoration-2 aria-[current]:underline-offset-[6px]"
        >
          {key.toUpperCase()}
        </a>
      ))}
    </div>
  )
}
