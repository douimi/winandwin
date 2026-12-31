import { ApiError } from '@/lib/api'
import type { EditorText } from './text'

/** The API answers in English: say it in the merchant's language instead. */
export function errorText(err: unknown, t: EditorText): string {
  return (err instanceof ApiError && t.errors[err.code]) || t.errorOther
}

export function isPlanLimit(err: unknown): boolean {
  return err instanceof ApiError && err.code === 'TIER_LIMIT'
}
