'use client'

import { Card } from '@winandwin/ui'
import { useApp } from '@/lib/i18n/app-lang-context'
import { QrPanel, type QrPanelProps } from './qr-panel'
import { QR_TEXT } from './qr-text'

/** Link and QR code block, for one game or for the shop's main link. */
export function QRSection(props: QrPanelProps) {
  const t = QR_TEXT[useApp().lang]
  return (
    <Card id="qr" className="scroll-mt-24 p-5 sm:p-6">
      <h2 className="mb-4 text-lg">{props.gameId ? t.gameTitle : t.mainTitle}</h2>
      <QrPanel {...props} />
    </Card>
  )
}
