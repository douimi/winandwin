import {
  CalendarCheck,
  ClipboardList,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Music2,
  Plane,
  Receipt,
  Star,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { Lang } from '@/lib/i18n/app-text'
import { isWebUrl } from '../settings/model'

interface ActionLink {
  /** Key of the CTA config the player reads */
  configKey: string
  kind: 'url' | 'instagram' | 'tiktok'
  placeholder: string
  /** Expected site: another one only raises a warning */
  hosts?: RegExp
}

export interface ActionDef {
  type: string
  group: 'reviews' | 'social' | 'direct'
  Icon: LucideIcon
  link?: ActionLink
}

export const ACTIONS: ActionDef[] = [
  {
    type: 'google_review',
    group: 'reviews',
    Icon: Star,
    link: {
      configKey: 'googlePlaceUrl',
      kind: 'url',
      placeholder: 'https://g.page/r/…/review',
      hosts: /(^|\.)(google\.[a-z.]+|g\.page|goo\.gl|g\.co)$/,
    },
  },
  {
    type: 'tripadvisor_review',
    group: 'reviews',
    Icon: Plane,
    link: {
      configKey: 'tripadvisorUrl',
      kind: 'url',
      placeholder: 'https://www.tripadvisor.fr/…',
      hosts: /(^|\.)tripadvisor\.[a-z.]+$/,
    },
  },
  {
    type: 'instagram_follow',
    group: 'social',
    Icon: Instagram,
    link: { configKey: 'instagramHandle', kind: 'instagram', placeholder: 'instagram.com/…' },
  },
  {
    type: 'facebook_like',
    group: 'social',
    Icon: Facebook,
    link: {
      configKey: 'facebookUrl',
      kind: 'url',
      placeholder: 'https://facebook.com/…',
      hosts: /(^|\.)(facebook\.com|fb\.(com|me))$/,
    },
  },
  {
    type: 'tiktok_follow',
    group: 'social',
    Icon: Music2,
    link: { configKey: 'tiktokHandle', kind: 'tiktok', placeholder: 'tiktok.com/@…' },
  },
  {
    type: 'whatsapp_join',
    group: 'social',
    Icon: MessageCircle,
    link: {
      configKey: 'whatsappUrl',
      kind: 'url',
      placeholder: 'https://chat.whatsapp.com/…',
      hosts: /(^|\.)(whatsapp\.com|wa\.me)$/,
    },
  },
  { type: 'refer_friend', group: 'social', Icon: Users },
  {
    type: 'book_appointment',
    group: 'direct',
    Icon: CalendarCheck,
    link: { configKey: 'bookingUrl', kind: 'url', placeholder: 'https://…' },
  },
  { type: 'email_collect', group: 'direct', Icon: Mail },
  { type: 'visit_stamp', group: 'direct', Icon: MapPin },
  { type: 'receipt_photo', group: 'direct', Icon: Receipt },
  { type: 'survey_feedback', group: 'direct', Icon: ClipboardList },
]

const UNKNOWN: ActionDef = { type: '', group: 'direct', Icon: Zap }

export const findAction = (type: string): ActionDef =>
  ACTIONS.find((action) => action.type === type) ?? { ...UNKNOWN, type }

const NAMES: Record<Lang, Record<string, string>> = {
  fr: {
    google_review: 'Avis Google',
    tripadvisor_review: 'Avis Tripadvisor',
    instagram_follow: 'Abonnement Instagram',
    facebook_like: 'Page Facebook',
    tiktok_follow: 'Abonnement TikTok',
    whatsapp_join: 'Groupe WhatsApp',
    refer_friend: 'Partage à un ami',
    book_appointment: 'Prise de rendez-vous',
    email_collect: 'Adresse e-mail',
    visit_stamp: 'Simple visite',
    receipt_photo: 'Photo du ticket',
    survey_feedback: 'Avis sur la visite',
  },
  en: {
    google_review: 'Google review',
    tripadvisor_review: 'Tripadvisor review',
    instagram_follow: 'Instagram follow',
    facebook_like: 'Facebook page',
    tiktok_follow: 'TikTok follow',
    whatsapp_join: 'WhatsApp group',
    refer_friend: 'Share with a friend',
    book_appointment: 'Appointment booking',
    email_collect: 'Email address',
    visit_stamp: 'Just a visit',
    receipt_photo: 'Receipt photo',
    survey_feedback: 'Visit feedback',
  },
}

export const actionName = (type: string, lang: Lang): string => NAMES[lang][type] ?? type.replace(/_/g, ' ')

const HANDLES = {
  instagram: { site: /^(https?:\/\/)?(www\.)?instagram\.com\//i, valid: /^[\w.]{1,30}$/, url: 'https://instagram.com/' },
  tiktok: { site: /^(https?:\/\/)?(www\.)?tiktok\.com\//i, valid: /^[\w.]{2,24}$/, url: 'https://tiktok.com/@' },
}

export type LinkCheck =
  | { ok: true; value: string; url: string; unusualSite: boolean }
  | { ok: false; reason: 'empty' | 'url' | 'handle' }

/** Cleans what the owner typed ("@cafe", a full profile address...) and gives the page the player will open. */
export function checkLink(link: ActionLink, input: string): LinkCheck {
  const text = input.trim()
  if (!text) return { ok: false, reason: 'empty' }

  if (link.kind === 'url') {
    const value = /^[a-z]+:/i.test(text) ? text : `https://${text}`
    if (!isWebUrl(value) || !new URL(value).hostname.includes('.')) return { ok: false, reason: 'url' }
    const unusualSite = link.hosts ? !link.hosts.test(new URL(value).hostname) : false
    return { ok: true, value, url: value, unusualSite }
  }

  const { site, valid, url } = HANDLES[link.kind]
  const value = text.replace(site, '').replace(/[/?].*$/, '').replace(/^@/, '')
  return valid.test(value)
    ? { ok: true, value, url: url + value, unusualSite: false }
    : { ok: false, reason: 'handle' }
}

/** The saved link of an action, or null when it takes none or has none yet. */
export function savedLink(type: string, config: Record<string, unknown>) {
  const { link } = findAction(type)
  if (!link) return null
  const check = checkLink(link, String(config[link.configKey] ?? ''))
  return check.ok ? check : null
}
