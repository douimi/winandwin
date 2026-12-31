import type { Lang } from '../text'
import { en } from './en'
import { fr } from './fr'

export type Copy = typeof fr

/** Read by server components only: each page ships the words of one language. */
export const COPY: Record<Lang, Copy> = { fr, en }
