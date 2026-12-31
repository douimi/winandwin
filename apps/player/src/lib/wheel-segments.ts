import type { GameProps, SpinResult } from '../types'

export interface WheelSegment {
  id: string
  name: string
  emoji?: string
  isPrize: boolean
}

/**
 * One wedge per prize plus a single losing wedge. A lone prize is shown twice
 * so the wheel does not look like a coin flip.
 */
export function buildWheelSegments(prizes: GameProps['prizes'], loseLabel: string): WheelSegment[] {
  const wedges = prizes.map((prize) => ({ ...prize, isPrize: true }))
  const only = wedges.length === 1 ? wedges[0] : undefined
  if (only) wedges.push({ ...only, id: `${only.id}-2` })
  return [...wedges, { id: 'lose', name: loseLabel, isPrize: false }]
}

/** The wedge that shows the server's result. */
export function findTargetIndex(segments: WheelSegment[], result: SpinResult): number {
  if (result.outcome === 'lose') return segments.length - 1
  return Math.max(0, segments.findIndex((s) => s.isPrize && s.name === result.prize?.name))
}

export interface WheelLabel {
  lines: string[]
  /** px */
  fontSize: number
  emojiSize: number
  /** The whole name is on the wheel */
  complete: boolean
}

const CHAR_WIDTH = 0.56

/** Break on words; null when a word is too long or too many lines are needed. */
function wrap(name: string, maxChars: number, maxLines: number): string[] | null {
  const lines: string[] = []
  for (const word of name.trim().split(/\s+/)) {
    if (word.length > maxChars) return null
    const last = lines[lines.length - 1]
    if (last !== undefined && last.length + word.length < maxChars) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  }
  return lines.length <= maxLines ? lines : null
}

/**
 * Labels stay upright while the wheel turns, so each must fit in a circle
 * inside its wedge. The biggest size that holds the full name wins; crowded
 * wheels show the emoji only and the page lists the names below.
 */
export function fitLabel(segment: WheelSegment, circle: number): WheelLabel {
  const width = circle * 0.94
  const emojiSize = segment.isPrize ? Math.min(34, circle * 0.36) : 0
  for (let fontSize = 16; fontSize >= 11; fontSize -= 0.5) {
    const maxLines = Math.min(3, Math.floor((circle * 0.96 - emojiSize) / (fontSize * 1.12)))
    const lines = wrap(segment.name, Math.floor(width / (fontSize * CHAR_WIDTH)), maxLines)
    if (lines) return { lines, fontSize, emojiSize, complete: true }
  }
  const maxChars = Math.floor(width / (11 * CHAR_WIDTH))
  if (maxChars >= 9) {
    return { lines: [`${segment.name.slice(0, maxChars - 1).trim()}…`], fontSize: 11, emojiSize, complete: false }
  }
  return { lines: [], fontSize: 11, emojiSize: Math.min(30, circle * 0.62), complete: !segment.isPrize }
}
