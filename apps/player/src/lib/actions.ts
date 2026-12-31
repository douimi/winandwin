import type { GameConfig } from '../types'

export type RequiredAction = GameConfig['requiredActions'][number]

const PENDING_KEY = 'winandwin_pending_action'
const PENDING_MAX_AGE = 30 * 60 * 1000

/** Actions the shop may ask a proof of */
const WITH_PROOF = ['google_review', 'tripadvisor_review', 'instagram_follow', 'facebook_like', 'tiktok_follow']
export const mayNeedProof = (type: string) => WITH_PROOF.includes(type)

/**
 * Pick ONE action to show this visit: the first not done yet, in the shop's
 * order (weight 1 first). Null when everything has been done.
 */
export function pickSingleAction(actions: RequiredAction[], done: string[]): RequiredAction | null {
  return actionsInOrder(actions).find((action) => !done.includes(action.type)) ?? null
}

export function actionsInOrder(actions: RequiredAction[]): RequiredAction[] {
  return [...actions].sort((a, b) => a.weight - b.weight)
}

/** Handles may be saved as a full profile link */
function handleOf(value: string | undefined, site: RegExp): string {
  return (value ?? '').replace(site, '').replace(/^@/, '').replace(/\/+$/, '')
}

/** The page the customer is sent to, when the shop has set one up. */
export function actionUrl({ type, config = {} }: Pick<RequiredAction, 'type' | 'config'>): string | undefined {
  switch (type) {
    case 'google_review': return config.googlePlaceUrl
    case 'tripadvisor_review': return config.tripadvisorUrl
    case 'facebook_like': return config.facebookUrl
    case 'book_appointment': return config.bookingUrl
    case 'whatsapp_join': return config.whatsappUrl
    case 'instagram_follow': {
      const handle = handleOf(config.instagramHandle, /^https?:\/\/(www\.)?instagram\.com\/?/i)
      return handle && `https://instagram.com/${handle}`
    }
    case 'tiktok_follow': {
      const handle = handleOf(config.tiktokHandle, /^https?:\/\/(www\.)?tiktok\.com\/?/i)
      return handle && `https://tiktok.com/@${handle}`
    }
  }
}

/** Remember the action before leaving, to resume when the customer comes back. */
export function savePendingAction(type: string, slug: string) {
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify({ type, slug, timestamp: Date.now() }))
  } catch { /* storage unavailable */ }
}

export function hasPendingAction(): boolean {
  try {
    return !!localStorage.getItem(PENDING_KEY)
  } catch {
    return false
  }
}

/** The action the customer left for, if it was for this shop and less than 30 minutes ago. */
export function takePendingAction(slug: string): string | null {
  try {
    const raw = localStorage.getItem(PENDING_KEY)
    if (!raw) return null
    localStorage.removeItem(PENDING_KEY)
    const pending = JSON.parse(raw) as { type: string; slug: string; timestamp: number }
    return pending.slug === slug && Date.now() - pending.timestamp < PENDING_MAX_AGE ? pending.type : null
  } catch {
    return null
  }
}
