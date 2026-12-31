import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google'
import { COPY } from './_landing/copy'
import { marketingMetadata, SITE_URL } from './_landing/routes'
import './globals.css'

// Two variable fonts, one file each: display for headings, sans for the rest.
const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-bricolage',
  display: 'swap',
})
const instrument = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument',
  display: 'swap',
})

// Defaults for every page; marketing pages (./_landing/routes.ts) set their own.
export const metadata: Metadata = {
  ...marketingMetadata('fr', '', COPY.fr.meta.title, COPY.fr.meta.description),
  // Each page declares its own canonical address
  alternates: undefined,
  metadataBase: new URL(SITE_URL),
  title: {
    default: COPY.fr.meta.title,
    template: '%s | Win & Win',
  },
  applicationName: 'Win & Win',
  authors: [{ name: 'Win & Win', url: SITE_URL }],
  robots: {
    index: true,
    follow: true,
    'max-snippet': -1,
    'max-image-preview': 'large',
    'max-video-preview': -1,
  },
  formatDetection: { email: false, address: false, telephone: false },
}

export const viewport: Viewport = {
  themeColor: '#FFFFFF',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The language script of the marketing pages corrects `lang` before React starts
    <html lang="fr" className={`${bricolage.variable} ${instrument.variable}`} suppressHydrationWarning>
      <head>
        <link rel="dns-prefetch" href="https://winandwin-api.douimiotmane.workers.dev" />
      </head>
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  )
}
