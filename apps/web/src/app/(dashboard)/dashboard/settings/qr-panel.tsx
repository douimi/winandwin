'use client'

import { Button } from '@winandwin/ui'
import { ArrowUpRight, Check, Copy, Download, Printer } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '@/lib/i18n/app-lang-context'
import { getPlayerUrl, getQrImageUrl } from '@/lib/player-url'
import { PrintDialog } from './print-dialog'
import { QR_TEXT } from './qr-text'
import { useCopy } from './use-copy'

export interface QrPanelProps {
  merchantSlug: string
  /** Show the link of this game; omit for the merchant's main link */
  gameId?: string
  gameName?: string
  /** The game is not live, so its link does not work yet */
  inactive?: boolean
}

/** QR code, link, and everything a shop does with them. */
export function QrPanel({ merchantSlug, gameId, gameName, inactive }: QrPanelProps) {
  const t = QR_TEXT[useApp().lang]
  const { copied, copy } = useCopy()
  const [printing, setPrinting] = useState(false)
  const url = getPlayerUrl(merchantSlug, gameId)
  const filename = gameId ? `qr-${merchantSlug}-${gameId.slice(0, 8)}` : `qr-${merchantSlug}`
  const svg = getQrImageUrl(merchantSlug, 'svg', gameId)

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:gap-6">
      <img
        src={svg}
        alt={t.alt(gameName ?? url)}
        width={176}
        height={176}
        className="mx-auto size-44 shrink-0 rounded-lg border border-border bg-white sm:mx-0"
      />

      <div className="min-w-0 flex-1 space-y-4">
        <div>
          <p className="break-all text-[15px] font-semibold">{url.replace(/^https?:\/\//, '')}</p>
          <p className="mt-1 text-sm text-muted-foreground">{gameId ? t.gameHelp : t.mainHelp}</p>
          {inactive && <p className="mt-2 rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning">{t.inactive}</p>}
        </div>

        <div className="grid gap-2 min-[480px]:flex min-[480px]:flex-wrap">
          <Button type="button" variant="ink" className="h-11" onClick={() => setPrinting(true)}>
            <Printer />
            {t.print}
          </Button>
          <Button type="button" variant="outline" className="h-11" onClick={() => copy(url)}>
            {copied ? <Check /> : <Copy />}
            <span aria-live="polite">{copied ? t.copied : t.copy}</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 text-sm font-semibold">
          <span className="sr-only">{t.download}</span>
          <a
            href={getQrImageUrl(merchantSlug, 'png', gameId)}
            download={`${filename}.png`}
            className="inline-flex min-h-11 items-center gap-1.5 underline-offset-4 hover:underline"
          >
            <Download className="size-4" />
            {t.png}
          </a>
          <a
            href={svg}
            download={`${filename}.svg`}
            className="inline-flex min-h-11 items-center gap-1.5 underline-offset-4 hover:underline"
          >
            <Download className="size-4" />
            {t.svg}
          </a>
          {!inactive && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 underline-offset-4 hover:underline"
            >
              <ArrowUpRight className="size-4" />
              {t.open}
            </a>
          )}
        </div>
      </div>

      <PrintDialog qrSrc={svg} gameName={gameName} open={printing} onClose={() => setPrinting(false)} />
    </div>
  )
}
