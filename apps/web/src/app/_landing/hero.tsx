import { buttonVariants, cn } from '@winandwin/ui'
import { type CityMeta } from './cities'
import type { Copy } from './copy'
import { HeroPhone } from './hero-phone'
import { HeroTry } from './hero-try'
import styles from './landing.module.css'
import { WhatsAppLink } from './shop-leaves'
import type { Lang } from './text'
import { WRAP } from './ui'
import { WhatsAppIcon } from './whatsapp-icon'

export function Hero({ lang, copy, city }: { lang: Lang; copy: Copy; city?: CityMeta }) {
  return (
    <section className="overflow-hidden">
      <div
        className={`${WRAP} grid gap-x-10 gap-y-14 pb-20 pt-8 sm:pt-12 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1fr_540px] lg:items-center lg:py-10 xl:grid-cols-[1fr_600px]`}
      >
        <div className="max-w-[600px]">
          <h1 className="text-[34px] leading-[1.06] sm:text-[54px] xl:text-[60px]">
            {city ? copy.meta.cityHeading(city.name[lang]) : copy.hero.title}
          </h1>
          <p className="mt-4 max-w-[50ch] text-[17px] leading-relaxed text-muted-foreground sm:mt-5 sm:text-lg">
            {copy.hero.lead}
          </p>
          {city && <p className="mt-3 max-w-[50ch] text-[17px] font-medium sm:text-lg">{city.pitch[lang]}</p>}
          <div className="mt-6 sm:mt-8">
            <HeroTry lang={lang} copy={copy.hero} />
          </div>
          <WhatsAppLink
            lang={lang}
            className={cn(buttonVariants({ size: 'lg', className: 'mt-5 w-full sm:w-auto [&_svg]:size-5' }))}
          >
            <WhatsAppIcon />
            {copy.whatsApp}
          </WhatsAppLink>
          <p className="mt-3 text-[15px] text-muted-foreground">{copy.hero.fact}</p>
        </div>

        <div id="jouer" className="relative mx-auto flex w-full max-w-[600px] scroll-mt-24 justify-center py-8 lg:py-9">
          <GiftBlocks />
          <div className="relative">
            <HeroPhone lang={lang} copy={copy.play} />
            <Bow />
          </div>
        </div>
      </div>
    </section>
  )
}

/** The logo's gift box at full size; the phone is what is inside. */
function GiftBlocks() {
  const blocks = [
    { color: 'bg-coral', x: '14%', y: '14%' },
    { color: 'bg-azure', x: '-14%', y: '14%' },
    { color: 'bg-amber', x: '14%', y: '-14%' },
    { color: 'bg-raspberry', x: '-14%', y: '-14%' },
  ]
  return (
    <div aria-hidden="true" className="absolute inset-0 grid grid-cols-2 grid-rows-[2fr_3fr] gap-3">
      {blocks.map((block) => (
        <span
          key={block.color}
          className={`${styles.unwrap} ${block.color} rounded-2xl`}
          style={{ '--from-x': block.x, '--from-y': block.y } as React.CSSProperties}
        />
      ))}
    </div>
  )
}

function Bow() {
  return (
    <svg
      viewBox="0 0 220 110"
      aria-hidden="true"
      className="pointer-events-none absolute -top-[62px] left-1/2 w-[190px] -translate-x-1/2 fill-none stroke-ribbon"
      strokeWidth="15"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M110 72C84 14 22 6 16 34c-5 24 48 38 94 38 46 0 99-14 94-38C198 6 136 14 110 72Z" />
    </svg>
  )
}
