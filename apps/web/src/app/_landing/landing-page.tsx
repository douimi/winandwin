import { type CityMeta, cityPath } from './cities'
import { ContactSection } from './contact-section'
import { COPY } from './copy'
import { DashboardSection } from './dashboard-section'
import { FaqSection } from './faq-section'
import { GamesSection } from './games-section'
import { Hero } from './hero'
import { How } from './how'
import { LandingJsonLd } from './json-ld'
import { PlansSection } from './plans-section'
import { WhatsAppLink } from './shop-leaves'
import { SiteFooter } from './site-footer'
import { SiteNav } from './site-nav'
import type { Lang } from './text'
import { WhatsAppIcon } from './whatsapp-icon'

/** Home page and city pages. Server-rendered in one language; only the games, the form and small leaves load script. */
export function LandingPage({ lang, city }: { lang: Lang; city?: CityMeta }) {
  const copy = COPY[lang]
  return (
    <div lang={lang}>
      <SiteNav lang={lang} copy={copy.nav} path={city ? cityPath(city) : ''} />
      <main id="top">
        <Hero lang={lang} copy={copy} city={city} />
        <div className="relative">
          <How lang={lang} copy={copy.how} />
          <GamesSection lang={lang} copy={copy} />
          <DashboardSection lang={lang} copy={copy.dashboard} />
          <PlansSection copy={copy.plans} />
          <FaqSection copy={copy.faq} />
          {/* Sticks to the foot of the screen between the hero and the contact section, which have their own button */}
          <div className="pointer-events-none absolute inset-0 z-30 px-4 sm:px-8">
            <WhatsAppLink
              lang={lang}
              label={copy.whatsApp}
              className="pointer-events-auto sticky top-[calc(100svh-4.5rem)] ml-auto flex size-13 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground shadow-lg transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <WhatsAppIcon className="size-7" />
            </WhatsAppLink>
          </div>
        </div>
        <ContactSection lang={lang} copy={copy.contact} whatsApp={copy.whatsApp} />
      </main>
      <SiteFooter lang={lang} copy={copy} />
      <LandingJsonLd copy={copy} />
    </div>
  )
}
