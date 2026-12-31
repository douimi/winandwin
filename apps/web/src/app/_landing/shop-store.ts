'use client'

import { useSyncExternalStore } from 'react'
import { TRADES, type Trade } from './trades'

/**
 * What the visitor told us about their shop. The islands of the page (phone,
 * table tent, dashboard, form, WhatsApp links) read it, so typing the name
 * once puts it everywhere.
 */
export interface Win {
  prize: string
  code: string
}

interface Shop {
  name: string
  trade: Trade
  plan: string | null
  wins: Win[]
}

const NAME_MAX = 28
const initial: Shop = { name: '', trade: 'cafe', plan: null, wins: [] }
let shop = initial
const listeners = new Set<() => void>()

export function updateShop(patch: Partial<Shop>) {
  shop = { ...shop, ...patch }
  for (const notify of listeners) notify()
}

export function addWin(win: Win) {
  updateShop({ wins: [win, ...shop.wins].slice(0, 2) })
}

export function useShop(): Shop {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
    () => shop,
    () => initial,
  )
}

/** Trimmed for display; the raw value stays in the input while typing. */
export function shopName(raw: string) {
  return raw.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX)
}

/** Link that opens the landing with this shop already filled in (table tent QR code). */
export function shopLink(origin: string, path: string, name: string, trade: Trade) {
  const query = new URLSearchParams({ shop: name, type: trade })
  return `${origin}${path}?${query}#jouer`
}

/** Fills the store from such a link. */
export function readShopLink() {
  const query = new URLSearchParams(window.location.search)
  const name = shopName(query.get('shop') ?? '')
  const trade = TRADES.find((key) => key === query.get('type'))
  if (name || trade) updateShop({ ...(name && { name }), ...(trade && { trade }) })
}
