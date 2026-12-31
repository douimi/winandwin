import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CITIES, type Country, cityPath, findCity } from './cities'
import { COPY } from './copy'
import { LandingPage } from './landing-page'
import { marketingMetadata } from './routes'
import type { Lang } from './text'

export interface CityProps {
  params: Promise<{ city: string }>
}

/** Everything a /[country]/[city] route file exports, for one country and one language. */
export function cityRoute(lang: Lang, country: Country) {
  return {
    generateStaticParams: () =>
      CITIES.filter((city) => city.country === country).map((city) => ({ city: city.slug })),

    async generateMetadata({ params }: CityProps): Promise<Metadata> {
      const city = findCity(country, (await params).city)
      if (!city) return {}
      const { meta } = COPY[lang]
      return marketingMetadata(
        lang,
        cityPath(city),
        meta.cityTitle(city.name[lang]),
        `${city.pitch[lang]} ${meta.description}`,
      )
    },

    async Page({ params }: CityProps) {
      const city = findCity(country, (await params).city)
      if (!city) notFound()
      return <LandingPage lang={lang} city={city} />
    },
  }
}
