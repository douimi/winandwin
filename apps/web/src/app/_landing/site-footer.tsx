import { Logo } from '@/components/logo'
import { CITIES, cityPath } from './cities'
import type { Copy } from './copy'
import { pagePath } from './routes'
import { type Lang, whatsAppUrl } from './text'
import { WRAP } from './ui'

const LINK = 'inline-flex min-h-11 items-center hover:underline hover:underline-offset-4 lg:min-h-8'

export function SiteFooter({ lang, copy }: { lang: Lang; copy: Copy }) {
  const home = pagePath(lang)
  const { nav, footer } = copy
  return (
    <footer className="border-t border-border bg-card pb-24 pt-14 lg:pb-12">
      <div className={`${WRAP} grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.4fr_1fr_1.2fr]`}>
        <div>
          <Logo className="h-14" />
          <p className="mt-4 max-w-[28ch] text-muted-foreground">{footer.line}</p>
        </div>
        <Column title={footer.cities} className="grid grid-cols-2">
          {CITIES.map((city) => (
            <a key={city.slug} href={pagePath(lang, cityPath(city))} className={LINK}>
              {city.name[lang]}
            </a>
          ))}
        </Column>
        <Column title={footer.site}>
          <a href={`${home}#how-it-works`} className={LINK}>
            {nav.how}
          </a>
          <a href={`${home}#plans`} className={LINK}>
            {nav.plans}
          </a>
          <a href={`${home}#contact`} className={LINK}>
            {nav.contact}
          </a>
          <a href={whatsAppUrl(lang)} target="_blank" rel="noopener noreferrer" className={LINK}>
            WhatsApp
          </a>
          <a href="/sign-in" className={LINK}>
            {nav.signIn}
          </a>
        </Column>
        <Column title={footer.legal}>
          <a href={pagePath(lang, '/terms')} className={LINK}>
            {footer.terms}
          </a>
          <a href={pagePath(lang, '/privacy')} className={LINK}>
            {footer.privacy}
          </a>
          <a href={pagePath(lang, '/confidentiality')} className={LINK}>
            {footer.confidentiality}
          </a>
          <p className="mt-3 text-sm text-muted-foreground">© {new Date().getFullYear()} Win &amp; Win</p>
        </Column>
      </div>
    </footer>
  )
}

function Column({
  title,
  className = 'flex flex-col items-start',
  children,
}: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-display text-base font-bold tracking-normal">{title}</h2>
      <div className={`mt-2 ${className}`}>{children}</div>
    </div>
  )
}
