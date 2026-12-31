import type { Metadata } from 'next'
import type { Lang } from './text'

export const SITE_URL = 'https://winandwin.club'

/** Same page in each language: French at the root, English under /en. */
export function pagePath(lang: Lang, path = '') {
  return lang === 'en' ? `/en${path}` : path || '/'
}

export function languageAlternates(lang: Lang, path = ''): Metadata['alternates'] {
  return {
    canonical: pagePath(lang, path),
    languages: { fr: pagePath('fr', path), en: pagePath('en', path), 'x-default': pagePath('fr', path) },
  }
}

/** Title, description and share card of one marketing page. */
export function marketingMetadata(lang: Lang, path: string, title: string, description: string): Metadata {
  const image = {
    url: lang === 'en' ? '/en/opengraph-image.png' : '/opengraph-image.png',
    width: 1200,
    height: 630,
    alt: title,
  }
  return {
    title: { absolute: title },
    description,
    alternates: languageAlternates(lang, path),
    openGraph: {
      title,
      description,
      url: pagePath(lang, path),
      type: 'website',
      siteName: 'Win & Win',
      locale: lang === 'en' ? 'en_US' : 'fr_MA',
      alternateLocale: lang === 'en' ? ['fr_MA', 'fr_FR'] : ['fr_FR', 'en_US'],
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}
