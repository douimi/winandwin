import type { updateMerchant } from '@/lib/api'
import type { SettingsText } from './text'

/** Everything the page edits. Numbers stay as typed text until they are saved. */
export interface Draft {
  name: string
  phone: string
  category: string
  timezone: string
  atmosphere: string
  customColor1: string
  customColor2: string
  customColor3: string
  primaryColor: string
  secondaryColor: string
  logoUrl: string
  backgroundUrl: string
  description: string
  showLogo: boolean
  showName: boolean
  language: string
  ctaMode: string
  cooldownHours: string
  maxWinsPerPeriod: string
  winPeriodDays: string
  validationPin: string
}

export type DraftErrors = Partial<Record<keyof Draft, string>>
export type SetField = <K extends keyof Draft>(key: K, value: Draft[K]) => void

/** What every section of the page receives. */
export interface SectionProps {
  draft: Draft
  errors: DraftErrors
  set: SetField
  text: SettingsText
}

export const SECTIONS = ['business', 'appearance', 'rules', 'pin', 'qr', 'account'] as const
export type SectionKey = (typeof SECTIONS)[number]

const SECTION_FIELDS: Partial<Record<SectionKey, (keyof Draft)[]>> = {
  business: ['name', 'phone', 'category', 'timezone'],
  rules: ['ctaMode', 'cooldownHours', 'maxWinsPerPeriod', 'winPeriodDays'],
  pin: ['validationPin'],
}

export function sectionOf(field: keyof Draft): SectionKey {
  return SECTIONS.find((key) => SECTION_FIELDS[key]?.includes(field)) ?? 'appearance'
}

/** The API sends more columns than the shared Merchant type declares, some of them null. */
export function toDraft(merchant: object): Draft {
  const row = merchant as Record<string, string | number | boolean | null | undefined>
  const read = (key: keyof Draft, fallback = '') => String(row[key] ?? fallback)
  return {
    name: read('name'),
    phone: read('phone'),
    category: read('category', 'restaurant'),
    timezone: read('timezone', 'Europe/Paris'),
    atmosphere: read('atmosphere', 'joyful'),
    customColor1: read('customColor1', '#dc2626'),
    customColor2: read('customColor2', '#0a0a0a'),
    customColor3: read('customColor3', '#f59e0b'),
    primaryColor: read('primaryColor', '#6366f1'),
    secondaryColor: read('secondaryColor', '#ec4899'),
    logoUrl: read('logoUrl'),
    backgroundUrl: read('backgroundUrl'),
    description: read('description'),
    showLogo: row.showLogo !== false,
    showName: row.showName !== false,
    language: read('language', 'en'),
    ctaMode: read('ctaMode', 'one_and_done'),
    cooldownHours: read('cooldownHours', '24'),
    maxWinsPerPeriod: read('maxWinsPerPeriod', '5'),
    winPeriodDays: read('winPeriodDays', '7'),
    validationPin: read('validationPin', '0000'),
  }
}

export const changedFields = (saved: Draft, draft: Draft) =>
  (Object.keys(draft) as (keyof Draft)[]).filter((key) => draft[key] !== saved[key])

export const NUMBER_LIMITS = {
  cooldownHours: [1, 720],
  maxWinsPerPeriod: [1, 100],
  winPeriodDays: [1, 90],
} as const

type NumberField = keyof typeof NUMBER_LIMITS
const isNumberField = (key: keyof Draft): key is NumberField => key in NUMBER_LIMITS

/** The value when it is a whole number the API accepts, else null. */
export function readNumber(draft: Draft, key: NumberField): number | null {
  const [min, max] = NUMBER_LIMITS[key]
  const value = Number(draft[key])
  return Number.isInteger(value) && value >= min && value <= max ? value : null
}

const HEX = /^#[0-9a-fA-F]{6}$/

export function isWebUrl(value: string): boolean {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

function check(draft: Draft, key: keyof Draft, text: SettingsText): string | undefined {
  if (isNumberField(key)) {
    const [min, max] = NUMBER_LIMITS[key]
    return readNumber(draft, key) === null ? text.errors.number(min, max) : undefined
  }
  const value = String(draft[key])
  switch (key) {
    case 'name':
      return value.trim() && value.length <= 100 ? undefined : text.errors.name
    case 'phone':
      return value.length <= 20 ? undefined : text.errors.phone
    case 'validationPin':
      return /^\d{4,6}$/.test(value) ? undefined : text.errors.pin
    case 'logoUrl':
    case 'backgroundUrl':
      return value === '' || isWebUrl(value) ? undefined : text.errors.url
    default:
      return /Color\d?$/.test(key) && !HEX.test(value) ? text.errors.color : undefined
  }
}

/** Only what the owner touched: an old value never blocks an unrelated save. */
export function validate(draft: Draft, keys: (keyof Draft)[], text: SettingsText): DraftErrors {
  const errors: DraftErrors = {}
  for (const key of keys) {
    const message = check(draft, key, text)
    if (message) errors[key] = message
  }
  return errors
}

export function toPayload(draft: Draft, keys: (keyof Draft)[]): Parameters<typeof updateMerchant>[1] {
  return Object.fromEntries(keys.map((key) => [key, isNumberField(key) ? Number(draft[key]) : draft[key]]))
}
