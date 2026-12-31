import { getTranslations, isRtl, LOCALES, type Locale, type Translations } from '@winandwin/shared/i18n'

let currentLocale: Locale = 'en'
let currentTranslations: Translations = getTranslations('en')

/** Dates in Arabic follow Morocco: western digits and local month names. */
const DATE_LOCALES: Record<Locale, string> = { en: 'en-GB', fr: 'fr-FR', es: 'es-ES', ar: 'ar-MA' }

export function setLocale(locale: string) {
  currentLocale = LOCALES.includes(locale as Locale) ? (locale as Locale) : 'en'
  currentTranslations = getTranslations(currentLocale)
  document.documentElement.dir = isRtl(currentLocale) ? 'rtl' : 'ltr'
  document.documentElement.lang = currentLocale
}

/** Until the shop's language is known: the one of the last visit, else the phone's. */
export function guessLocale(lookStorageKey: string) {
  let saved: string | undefined
  try {
    saved = JSON.parse(localStorage.getItem(lookStorageKey) ?? '{}').lang
  } catch { /* storage unavailable */ }
  setLocale(saved ?? navigator.language.slice(0, 2))
}

export function useT(): Translations {
  return currentTranslations
}

/** Fill the {placeholders} of a text. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (all, key) => String(values[key] ?? all))
}

export function formatDay(iso: string): string {
  return new Intl.DateTimeFormat(DATE_LOCALES[currentLocale], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(iso))
}

export function formatMoment(time: number): string {
  return new Intl.DateTimeFormat(DATE_LOCALES[currentLocale], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(time).replace(/ (\S+)$/, '\u00a0$1')
}
