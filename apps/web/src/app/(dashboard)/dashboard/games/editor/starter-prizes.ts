import type { Lang } from '@/lib/i18n/app-text'
import { newPrize, type PrizeDraft } from './prize-model'

type Idea = [emoji: string, fr: string, en: string]

/** Three ideas per trade, from cheap and frequent to generous and rare. */
const IDEAS: Record<string, [Idea, Idea, Idea]> = {
  restaurant: [
    ['☕', 'Café offert', 'Free coffee'],
    ['🍰', 'Dessert offert', 'Free dessert'],
    ['🍽️', 'Plat du jour offert', 'Free dish of the day'],
  ],
  cafe: [
    ['🍪', 'Cookie offert', 'Free cookie'],
    ['☕', 'Café offert', 'Free coffee'],
    ['🥐', 'Petit-déjeuner offert', 'Free breakfast'],
  ],
  bar: [
    ['🥜', 'Assiette à grignoter', 'Free snack plate'],
    ['🍹', 'Boisson offerte', 'Free drink'],
    ['🧀', 'Planche à partager', 'Sharing board'],
  ],
  retail: [
    ['🏷️', '-10 % sur un article', '10% off one item'],
    ['🎀', 'Paquet cadeau offert', 'Free gift wrapping'],
    ['🛍️', '-20 % sur votre panier', '20% off your basket'],
  ],
  salon: [
    ['🧴', 'Échantillon offert', 'Free sample'],
    ['💆', 'Soin express offert', 'Free express treatment'],
    ['💇', 'Brushing offert', 'Free blow-dry'],
  ],
  gym: [
    ['💧', 'Boisson offerte', 'Free drink'],
    ['🎟️', 'Séance pour un ami', 'Guest pass for a friend'],
    ['🏋️', 'Séance avec un coach', 'Session with a trainer'],
  ],
  entertainment: [
    ['🍿', 'Pop-corn offert', 'Free popcorn'],
    ['🥤', 'Boisson offerte', 'Free drink'],
    ['🎟️', 'Entrée offerte', 'Free entry'],
  ],
  hotel: [
    ['🍵', 'Boisson d’accueil', 'Welcome drink'],
    ['🥐', 'Petit-déjeuner offert', 'Free breakfast'],
    ['🛎️', 'Départ tardif offert', 'Free late check-out'],
  ],
  other: [
    ['🎁', 'Petit cadeau surprise', 'Small surprise gift'],
    ['🏷️', '-10 % sur votre achat', '10% off your purchase'],
    ['⭐', '-20 % à la prochaine visite', '20% off your next visit'],
  ],
}

const FREQUENCIES = [60, 30, 10]

export function starterPrizes(category: string, lang: Lang): PrizeDraft[] {
  const ideas = IDEAS[category] ?? IDEAS.other ?? []
  return ideas.map(([emoji, fr, en], i) =>
    newPrize({ emoji, name: lang === 'fr' ? fr : en, winRate: FREQUENCIES[i] ?? 10 }),
  )
}

/** Emoji offered next to the free text field. */
export const EMOJI_CHOICES = [
  '🎁', '☕', '🍪', '🥐', '🍰', '🍦', '🍹', '🥤', '🍕', '🍽️', '🏷️', '🎟️', '🛍️', '💆', '💇', '⭐',
]
