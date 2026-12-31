import type { Lang } from './text'

// One entry per /maroc/[city] and /france/[city] page (and its /en twin).
// Adding a city here is enough: routes, sitemap and footer read this list.

export type Country = 'maroc' | 'france'

export interface CityMeta {
  slug: string
  country: Country
  name: Record<Lang, string>
  /** One true sentence for this page; no local customers or figures we cannot prove. */
  pitch: Record<Lang, string>
}

export const CITIES: CityMeta[] = [
  {
    slug: 'casablanca',
    country: 'maroc',
    name: { fr: 'Casablanca', en: 'Casablanca' },
    pitch: {
      fr: 'Win & Win est basé à Casablanca : on vous aide à créer votre premier jeu sur WhatsApp.',
      en: 'Win & Win is based in Casablanca: we help you set up your first game on WhatsApp.',
    },
  },
  {
    slug: 'rabat',
    country: 'maroc',
    name: { fr: 'Rabat', en: 'Rabat' },
    pitch: {
      fr: 'Le compte, le jeu et le QR code se préparent en ligne, sans rendez-vous ni installation.',
      en: 'You set up the account, the game and the QR code online, with no appointment or installation.',
    },
  },
  {
    slug: 'marrakech',
    country: 'maroc',
    name: { fr: 'Marrakech', en: 'Marrakech' },
    pitch: {
      fr: 'Vous recevez des voyageurs ? Affichez le jeu en français, anglais, espagnol ou arabe.',
      en: 'Do you host travellers? Show the game in French, English, Spanish or Arabic.',
    },
  },
  {
    slug: 'tanger',
    country: 'maroc',
    name: { fr: 'Tanger', en: 'Tangier' },
    pitch: {
      fr: 'À la place d’une carte à tamponner, le client gagne un coupon à utiliser chez vous.',
      en: 'In place of a stamp card, customers win a coupon to use at your shop.',
    },
  },
  {
    slug: 'agadir',
    country: 'maroc',
    name: { fr: 'Agadir', en: 'Agadir' },
    pitch: {
      fr: 'Mettez le jeu en pause hors saison et relancez-le quand la clientèle revient.',
      en: 'Pause the game in the low season and start it again when customers return.',
    },
  },
  {
    slug: 'fes',
    country: 'maroc',
    name: { fr: 'Fès', en: 'Fez' },
    pitch: {
      fr: 'Vous gérez tout depuis votre navigateur et l’équipe vous répond en français sur WhatsApp.',
      en: 'You run everything from your browser, and the team answers in French or English on WhatsApp.',
    },
  },
  {
    slug: 'paris',
    country: 'france',
    name: { fr: 'Paris', en: 'Paris' },
    pitch: {
      fr: 'Le client joue dans son navigateur, sans rien installer, et reçoit son coupon par email.',
      en: 'Customers play in their browser with nothing to install, and get their coupon by email.',
    },
  },
  {
    slug: 'lyon',
    country: 'france',
    name: { fr: 'Lyon', en: 'Lyon' },
    pitch: {
      fr: 'Abonnement Instagram, email ou groupe WhatsApp : vous choisissez l’action demandée avant la partie.',
      en: 'Instagram follow, email or WhatsApp group: you choose what customers do before they play.',
    },
  },
  {
    slug: 'marseille',
    country: 'france',
    name: { fr: 'Marseille', en: 'Marseille' },
    pitch: {
      fr: 'Vous fixez les cadeaux et le nombre maximum de gagnants par jour, puis le jeu tourne seul.',
      en: 'You set the prizes and the most winners per day, then the game runs by itself.',
    },
  },
]

export function findCity(country: Country, slug: string): CityMeta | null {
  return CITIES.find((c) => c.country === country && c.slug === slug) ?? null
}

export function cityPath(city: CityMeta) {
  return `/${city.country}/${city.slug}`
}
