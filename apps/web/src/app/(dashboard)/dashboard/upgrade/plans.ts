import type { Lang } from '@/lib/i18n/app-text'

export const TIERS = ['free', 'starter', 'pro', 'enterprise'] as const
export type Tier = (typeof TIERS)[number]

export const isTier = (value: string): value is Tier => (TIERS as readonly string[]).includes(value)

/** Euros a month; null is quoted on request. */
export const PRICES: Record<Tier, number | null> = { free: 0, starter: 29, pro: 79, enterprise: null }

/** true: included, false: not included, otherwise the amount or level. */
export type Cell = boolean | string

export interface Row {
  label: string
  cells: Record<Tier, Cell>
}

const row = (label: string, free: Cell, starter: Cell, pro: Cell, enterprise: Cell): Row => ({
  label,
  cells: { free, starter, pro, enterprise },
})

/**
 * What each plan gives. Limits follow TIER_LIMITS (packages/shared), locks
 * follow lib/tier-features.ts, the rest is the commercial offer.
 */
export const PLAN_ROWS: Record<Lang, { title: string; rows: Row[] }[]> = {
  fr: [
    {
      title: 'Vos jeux',
      rows: [
        row('Parties par mois', '200', '2 000', '20 000', 'Illimité'),
        row('Jeux actifs en même temps', '1', '1', '3', 'Illimité'),
        row('Types de jeux', 'Roue, boîte mystère', 'Tous', 'Tous', 'Tous'),
        row('Lots par jeu', '3', '10', 'Illimité', 'Illimité'),
        row('Actions demandées', '3', 'Illimité', 'Illimité', 'Illimité'),
        row('Établissements', '1', '1', '5', 'Illimité'),
      ],
    },
    {
      title: 'Votre page de jeu',
      rows: [
        row('Ambiance et couleurs au choix', false, false, true, true),
        row('Phrase d’accueil', false, false, true, true),
        row('Nouvel essai après une partie perdue', false, false, true, true),
      ],
    },
    {
      title: 'Suivi',
      rows: [
        row('Statistiques', 'Essentielles', 'Détaillées', 'Avancées', 'Avancées'),
        row('Choix de la période et parcours client', false, false, true, true),
        row('Export des joueurs et des coupons', false, false, true, true),
        row('Tests A/B', false, false, true, true),
      ],
    },
    {
      title: 'Service',
      rows: [
        row('Accès à l’API', false, 'Lecture seule', 'Complet', 'Complet'),
        row('Support dédié', false, false, false, true),
        row('Intégrations sur mesure', false, false, false, true),
      ],
    },
  ],
  en: [
    {
      title: 'Your games',
      rows: [
        row('Plays per month', '200', '2,000', '20,000', 'Unlimited'),
        row('Games active at once', '1', '1', '3', 'Unlimited'),
        row('Game types', 'Wheel, mystery box', 'All', 'All', 'All'),
        row('Prizes per game', '3', '10', 'Unlimited', 'Unlimited'),
        row('Requested actions', '3', 'Unlimited', 'Unlimited', 'Unlimited'),
        row('Locations', '1', '1', '5', 'Unlimited'),
      ],
    },
    {
      title: 'Your game page',
      rows: [
        row('Choice of atmosphere and colours', false, false, true, true),
        row('Welcome line', false, false, true, true),
        row('Another try after a lost play', false, false, true, true),
      ],
    },
    {
      title: 'Tracking',
      rows: [
        row('Statistics', 'Basic', 'Detailed', 'Advanced', 'Advanced'),
        row('Choice of period and customer path', false, false, true, true),
        row('Export of players and coupons', false, false, true, true),
        row('A/B testing', false, false, true, true),
      ],
    },
    {
      title: 'Service',
      rows: [
        row('API access', false, 'Read only', 'Full', 'Full'),
        row('Dedicated support', false, false, false, true),
        row('Custom integrations', false, false, false, true),
      ],
    },
  ],
}
