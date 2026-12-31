import { Logo } from '@/components/logo'
import { AccountLinks } from './account-links'
import type { Copy } from './copy'
import { LangScript } from './lang-script'
import { LangSwitch } from './lang-switch'
import { MobileMenu } from './mobile-menu'
import { pagePath } from './routes'
import type { Lang } from './text'
import { WRAP } from './ui'

/** `path` is this page without its language prefix ('' for the home page). */
export function SiteNav({ lang, copy, path = '' }: { lang: Lang; copy: Copy['nav']; path?: string }) {
  const hrefs = { fr: pagePath('fr', path), en: pagePath('en', path) }
  // Legal pages have none of these sections: their links go to the home page
  const isLanding = path === '' || /^\/(maroc|france)\//.test(path)
  const base = isLanding ? '' : pagePath(lang)
  const links = [
    { href: `${base}#how-it-works`, label: copy.how },
    { href: `${base}#games`, label: copy.games },
    { href: `${base}#features`, label: copy.dashboard },
    { href: `${base}#plans`, label: copy.plans },
    { href: `${base}#contact`, label: copy.contact },
  ]

  return (
    <>
      <LangScript lang={lang} otherHref={hrefs[lang === 'fr' ? 'en' : 'fr']} />
      <header className="sticky top-0 z-40 border-b border-border bg-card">
        <a
          href="#top"
          className="absolute left-4 top-2 z-50 -translate-y-20 rounded-lg bg-foreground px-4 py-3 font-semibold text-background focus:translate-y-0"
        >
          {copy.skip}
        </a>
        <div className={`${WRAP} flex h-16 items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]`}>
          <a href={pagePath(lang)} className="flex h-11 w-fit items-center">
            <Logo className="h-11" priority />
          </a>
          <nav className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="flex h-11 items-center whitespace-nowrap px-3 text-[15px] font-medium decoration-2 underline-offset-[6px] hover:underline"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center justify-end gap-1">
            <LangSwitch lang={lang} hrefs={hrefs} label={copy.language} />
            <div className="hidden items-center lg:flex">
              <AccountLinks copy={copy} />
            </div>
            <MobileMenu label={copy.menu}>
              <nav>
                {links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="flex h-14 items-center border-b border-border font-display text-xl font-bold"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
              <div className="mt-5 flex items-center justify-between gap-3">
                <AccountLinks copy={copy} compact />
              </div>
            </MobileMenu>
          </div>
        </div>
      </header>
    </>
  )
}
