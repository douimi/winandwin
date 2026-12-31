import type { Lang } from './text'

export const TRADES = ['cafe', 'restaurant', 'salon', 'shop'] as const
export type Trade = (typeof TRADES)[number]

export interface Prize {
  emoji: string
  name: string
}

interface TradeCopy {
  label: string
  /** Stands in for the shop's name until the visitor types it. */
  placeholder: string
  prizes: Prize[]
}

/** Demo prizes per trade: five each, the sixth wedge of the wheel is "try again". */
export const TRADE_COPY: Record<Lang, Record<Trade, TradeCopy>> = {
  fr: {
    cafe: {
      label: 'Café',
      placeholder: 'Votre café',
      prizes: [
        { emoji: '☕', name: 'Café offert' },
        { emoji: '🥐', name: 'Croissant offert' },
        { emoji: '🏷️', name: '-20 % au comptoir' },
        { emoji: '🍪', name: 'Cookie offert' },
        { emoji: '🍊', name: 'Jus offert' },
      ],
    },
    restaurant: {
      label: 'Restaurant',
      placeholder: 'Votre restaurant',
      prizes: [
        { emoji: '🍰', name: 'Dessert offert' },
        { emoji: '🥗', name: 'Entrée offerte' },
        { emoji: '🏷️', name: '-10 % sur l’addition' },
        { emoji: '☕', name: 'Café offert' },
        { emoji: '🥤', name: 'Boisson offerte' },
      ],
    },
    salon: {
      label: 'Salon',
      placeholder: 'Votre salon',
      prizes: [
        { emoji: '🧴', name: 'Soin offert' },
        { emoji: '💇', name: 'Brushing offert' },
        { emoji: '🏷️', name: '-20 % sur la coupe' },
        { emoji: '💅', name: 'Vernis offert' },
        { emoji: '🎁', name: 'Produit offert' },
      ],
    },
    shop: {
      label: 'Boutique',
      placeholder: 'Votre boutique',
      prizes: [
        { emoji: '🎁', name: 'Cadeau surprise' },
        { emoji: '🏷️', name: '-15 % en caisse' },
        { emoji: '👜', name: 'Sac offert' },
        { emoji: '🧦', name: 'Accessoire offert' },
        { emoji: '🚚', name: 'Livraison offerte' },
      ],
    },
  },
  en: {
    cafe: {
      label: 'Café',
      placeholder: 'Your café',
      prizes: [
        { emoji: '☕', name: 'Free coffee' },
        { emoji: '🥐', name: 'Free croissant' },
        { emoji: '🏷️', name: '20% off today' },
        { emoji: '🍪', name: 'Free cookie' },
        { emoji: '🍊', name: 'Free juice' },
      ],
    },
    restaurant: {
      label: 'Restaurant',
      placeholder: 'Your restaurant',
      prizes: [
        { emoji: '🍰', name: 'Free dessert' },
        { emoji: '🥗', name: 'Free starter' },
        { emoji: '🏷️', name: '10% off the bill' },
        { emoji: '☕', name: 'Free coffee' },
        { emoji: '🥤', name: 'Free drink' },
      ],
    },
    salon: {
      label: 'Salon',
      placeholder: 'Your salon',
      prizes: [
        { emoji: '🧴', name: 'Free treatment' },
        { emoji: '💇', name: 'Free blow-dry' },
        { emoji: '🏷️', name: '20% off a cut' },
        { emoji: '💅', name: 'Free polish' },
        { emoji: '🎁', name: 'Free product' },
      ],
    },
    shop: {
      label: 'Shop',
      placeholder: 'Your shop',
      prizes: [
        { emoji: '🎁', name: 'Surprise gift' },
        { emoji: '🏷️', name: '15% off today' },
        { emoji: '👜', name: 'Free tote bag' },
        { emoji: '🧦', name: 'Free accessory' },
        { emoji: '🚚', name: 'Free delivery' },
      ],
    },
  },
}
