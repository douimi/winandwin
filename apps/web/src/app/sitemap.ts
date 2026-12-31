import type { MetadataRoute } from 'next'
import { CITIES, cityPath } from './_landing/cities'
import { SITE_URL, pagePath } from './_landing/routes'

// Public pages only, each with its French and English address. The dashboard,
// the admin and in-page anchors have nothing to offer a search engine.
const PAGES = [
  { path: '', priority: 1 },
  ...CITIES.map((city) => ({ path: cityPath(city), priority: 0.8 })),
  { path: '/privacy', priority: 0.3 },
  { path: '/terms', priority: 0.3 },
  { path: '/confidentiality', priority: 0.3 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (lang: 'fr' | 'en', path: string) => `${SITE_URL}${pagePath(lang, path)}`
  const pages = PAGES.flatMap(({ path, priority }) =>
    (['fr', 'en'] as const).map((lang) => ({
      url: url(lang, path),
      priority,
      alternates: { languages: { fr: url('fr', path), en: url('en', path) } },
    })),
  )
  return [...pages, { url: `${SITE_URL}/sign-up`, priority: 0.5 }, { url: `${SITE_URL}/sign-in`, priority: 0.3 }]
}
