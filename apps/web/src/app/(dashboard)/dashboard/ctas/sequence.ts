import type { CtaItem } from '@/lib/api'

/** The API refuses a higher weight; past it, the last actions share the same rank. */
const MAX_WEIGHT = 10

export function splitActions(list: CtaItem[]) {
  const sorted = [...list].sort((a, b) => a.weight - b.weight || a.createdAt.localeCompare(b.createdAt))
  return { active: sorted.filter((cta) => cta.enabled), inactive: sorted.filter((cta) => !cta.enabled) }
}

/** Gives each action the weight of its place: the player shows the lowest first. */
export const ranked = (list: CtaItem[]): CtaItem[] =>
  list.map((cta, i) => ({ ...cta, weight: Math.min(i + 1, MAX_WEIGHT) }))

export const endWeight = (activeCount: number) => Math.min(activeCount + 1, MAX_WEIGHT)

/** Two actions with the same weight: the player's order is then left to chance. */
export const hasTies = (active: CtaItem[]) =>
  active.length <= MAX_WEIGHT && new Set(active.map((cta) => cta.weight)).size < active.length

export function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}
