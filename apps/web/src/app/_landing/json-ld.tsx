import type { Copy } from './copy'
import { SITE_URL } from './routes'

/** Structured data, built from the words shown on the page so the two never drift apart. */
export function LandingJsonLd({ copy }: { copy: Copy }) {
  const [starter, pro] = copy.plans.items
  const data = [
    {
      '@type': 'Organization',
      name: 'Win & Win',
      alternateName: 'winandwin.club',
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      address: { '@type': 'PostalAddress', addressCountry: 'MA', addressLocality: 'Casablanca' },
      areaServed: ['MA', 'FR'],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'sales',
        url: `${SITE_URL}/#contact`,
        availableLanguage: ['fr', 'en'],
      },
    },
    {
      '@type': 'SoftwareApplication',
      name: 'Win & Win',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description: copy.meta.description,
      url: SITE_URL,
      image: `${SITE_URL}/opengraph-image.png`,
      offers: [starter, pro].map((plan) => ({
        '@type': 'Offer',
        name: plan?.name,
        price: String(plan?.monthly),
        priceCurrency: 'MAD',
        description: plan?.features.join(', '),
      })),
    },
    {
      '@type': 'FAQPage',
      mainEntity: copy.faq.items.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ]
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': data }) }}
    />
  )
}
