import type { Lang } from './text'

const locale = (lang: Lang) => (lang === 'fr' ? 'fr-FR' : 'en-GB')

export function formatNumber(value: number, lang: Lang) {
  return value.toLocaleString(locale(lang))
}

/** "28 déc." this year, "28 déc. 2025" otherwise. */
export function formatDate(iso: string, lang: Lang) {
  const date = new Date(iso)
  return date.toLocaleDateString(locale(lang), {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
  })
}

export function formatTime(iso: string, lang: Lang) {
  return new Date(iso).toLocaleTimeString(locale(lang), { hour: '2-digit', minute: '2-digit' })
}

export function formatDateTime(iso: string, lang: Lang) {
  return `${formatDate(iso, lang)}, ${formatTime(iso, lang)}`
}

export function daysSince(iso: string) {
  return (Date.now() - new Date(iso).getTime()) / 86_400_000
}

/** "il y a 3 jours", "dans 2 heures". */
export function formatRelative(iso: string, lang: Lang) {
  const minutes = (new Date(iso).getTime() - Date.now()) / 60_000
  const relative = new Intl.RelativeTimeFormat(locale(lang), { numeric: 'auto' })
  const size = Math.abs(minutes)
  if (size < 60) return relative.format(Math.round(minutes), 'minute')
  if (size < 60 * 24) return relative.format(Math.round(minutes / 60), 'hour')
  if (size < 60 * 24 * 30) return relative.format(Math.round(minutes / 1440), 'day')
  if (size < 60 * 24 * 365) return relative.format(Math.round(minutes / 43_200), 'month')
  return relative.format(Math.round(minutes / 525_600), 'year')
}
