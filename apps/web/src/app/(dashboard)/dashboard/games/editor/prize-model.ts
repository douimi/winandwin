import type { AddPrizePayload, PrizeDetail, UpdatePrizePayload } from '@/lib/api'

export type Conditions = [string, string, string]

/** A prize as edited in the forms. */
export interface PrizeDraft {
  /** Stable React key; new prizes have no server id yet */
  key: string
  id: string | null
  name: string
  emoji: string
  winRate: number
  couponValidityDays: number
  couponActivationDelayHours: number
  maxTotal: number | null
  maxPerDay: number | null
  totalWon: number
  conditionsEnabled: boolean
  conditions: Conditions
}

export const DEFAULT_EMOJI = '🎁'
export const VALIDITY_DAYS = [7, 14, 30, 60, 90, 180, 365]
export const ACTIVATION_HOURS = [0, 1, 24, 48, 72]

let nextKey = 0

export function newPrize(values: Partial<PrizeDraft> = {}): PrizeDraft {
  return {
    key: `new-${nextKey++}`,
    id: null,
    name: '',
    emoji: DEFAULT_EMOJI,
    winRate: 50,
    couponValidityDays: 30,
    couponActivationDelayHours: 24,
    maxTotal: null,
    maxPerDay: null,
    totalWon: 0,
    conditionsEnabled: false,
    conditions: ['', '', ''],
    ...values,
  }
}

export function prizeToDraft(prize: PrizeDetail): PrizeDraft {
  const conditions = prize.redemptionConditions ?? []
  return {
    key: prize.id,
    id: prize.id,
    name: prize.name,
    emoji: prize.emoji ?? DEFAULT_EMOJI,
    winRate: Number(prize.winRate),
    couponValidityDays: prize.couponValidityDays,
    couponActivationDelayHours: prize.couponActivationDelayHours,
    maxTotal: prize.maxTotal ?? null,
    maxPerDay: prize.maxPerDay ?? null,
    totalWon: prize.totalWon,
    conditionsEnabled: conditions.length > 0,
    conditions: [conditions[0] ?? '', conditions[1] ?? '', conditions[2] ?? ''],
  }
}

function conditionList(draft: PrizeDraft): string[] {
  return draft.conditionsEnabled ? draft.conditions.map((c) => c.trim()).filter(Boolean) : []
}

/** Payload to create the prize; limits left empty are not sent. */
export function toNewPrizePayload(draft: PrizeDraft): AddPrizePayload {
  return {
    name: draft.name.trim(),
    emoji: draft.emoji,
    winRate: draft.winRate,
    couponValidityDays: draft.couponValidityDays,
    couponActivationDelayHours: draft.couponActivationDelayHours,
    redemptionConditions: conditionList(draft),
    ...(draft.maxTotal !== null ? { maxTotal: draft.maxTotal } : {}),
    ...(draft.maxPerDay !== null ? { maxPerDay: draft.maxPerDay } : {}),
  }
}

/** Only the fields that differ from the saved prize; empty when nothing changed. */
export function changedFields(draft: PrizeDraft, saved: PrizeDraft): UpdatePrizePayload {
  const patch: UpdatePrizePayload = {}
  if (draft.name.trim() !== saved.name) patch.name = draft.name.trim()
  if (draft.emoji !== saved.emoji) patch.emoji = draft.emoji
  if (draft.winRate !== saved.winRate) patch.winRate = draft.winRate
  if (draft.couponValidityDays !== saved.couponValidityDays) {
    patch.couponValidityDays = draft.couponValidityDays
  }
  if (draft.couponActivationDelayHours !== saved.couponActivationDelayHours) {
    patch.couponActivationDelayHours = draft.couponActivationDelayHours
  }
  if (draft.maxTotal !== saved.maxTotal) patch.maxTotal = draft.maxTotal
  if (draft.maxPerDay !== saved.maxPerDay) patch.maxPerDay = draft.maxPerDay
  const conditions = conditionList(draft)
  if (JSON.stringify(conditions) !== JSON.stringify(conditionList(saved))) {
    patch.redemptionConditions = conditions
  }
  return patch
}

export function isPrizeDirty(draft: PrizeDraft, saved: PrizeDraft | undefined): boolean {
  return (
    !saved ||
    draft.conditionsEnabled !== saved.conditionsEnabled ||
    Object.keys(changedFields(draft, saved)).length > 0
  )
}

export type PrizeProblem = 'name' | 'condition'

export function findPrizeProblem(draft: PrizeDraft): PrizeProblem | null {
  if (!draft.name.trim()) return 'name'
  if (draft.conditionsEnabled && !draft.conditions[0].trim()) return 'condition'
  return null
}
