import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { ValidateScreen } from '../validate-screen'

export const metadata: Metadata = {
  title: 'Valider un coupon',
  description: 'Page réservée au personnel du commerce.',
  robots: { index: false },
}

/** French unless the browser clearly prefers English. */
async function getBrowserLang() {
  const accepted = (await headers()).get('accept-language') ?? ''
  return accepted.match(/\b(fr|en)\b/i)?.[1]?.toLowerCase() === 'en' ? 'en' : 'fr'
}

export default async function ValidatePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  return <ValidateScreen code={decodeURIComponent(code)} browserLang={await getBrowserLang()} />
}
