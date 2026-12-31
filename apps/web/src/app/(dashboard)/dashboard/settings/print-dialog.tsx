'use client'

import { Button, Input, Label } from '@winandwin/ui'
import { Printer } from 'lucide-react'
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Segmented } from '@/components/app-ui'
import { useApp } from '@/lib/i18n/app-lang-context'
import { Modal } from '../../modal'
import { useShop } from '../games/editor/use-shop'
import { QR_TEXT } from './qr-text'
import { TableCard } from './table-card'

type Format = 'cards' | 'poster'

// On paper only the sheet exists: the whole app is hidden while printing
const PRINT_CSS = `
@page { size: A4 portrait; margin: 0 }
@media print {
  body > *:not([data-print-sheet]) { display: none !important }
  html, body { background: #fff !important }
}`

export function PrintDialog({
  qrSrc,
  gameName,
  open,
  onClose,
}: { qrSrc: string; gameName?: string; open: boolean; onClose: () => void }) {
  const t = QR_TEXT[useApp().lang]
  return (
    <Modal title={t.printTitle} open={open} onClose={onClose} className="max-w-2xl">
      <PrintForm qrSrc={qrSrc} gameName={gameName} />
    </Modal>
  )
}

function PrintForm({ qrSrc, gameName }: { qrSrc: string; gameName?: string }) {
  const t = QR_TEXT[useApp().lang]
  const shop = useShop()
  const [format, setFormat] = useState<Format>('cards')
  const [phrase, setPhrase] = useState<string | null>(null)
  const sheet = useRef<HTMLDivElement>(null)

  const card = (
    <TableCard
      shopName={shop?.name ?? ''}
      phrase={phrase?.trim() || t.phraseDefault}
      gameName={gameName}
      steps={t.steps}
      qrSrc={qrSrc}
    />
  )

  async function print() {
    // A QR code still loading would leave a hole on the paper
    const images = [...(sheet.current?.querySelectorAll('img') ?? [])]
    await Promise.all(images.map((img) => img.decode().catch(() => undefined)))
    window.print()
  }

  return (
    <div className="grid gap-6 sm:grid-cols-[1fr_240px]">
      <div className="flex flex-col gap-5 sm:order-first">
        <div className="space-y-2">
          <p className="text-sm font-medium">{t.format}</p>
          <Segmented<Format>
            label={t.format}
            value={format}
            onChange={setFormat}
            options={[
              { value: 'cards', label: t.cards },
              { value: 'poster', label: t.poster },
            ]}
          />
          <p className="text-[13px] text-muted-foreground">{t.sheet}</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="card-phrase">{t.phrase}</Label>
          <Input
            id="card-phrase"
            value={phrase ?? ''}
            placeholder={t.phraseDefault}
            maxLength={48}
            onChange={(e) => setPhrase(e.target.value)}
            className="h-11 text-base sm:text-sm"
          />
        </div>
        <Button type="button" size="lg" className="w-full sm:mt-auto" onClick={print} disabled={!shop}>
          <Printer />
          {shop ? t.printNow : t.preparing}
        </Button>
      </div>

      <div className="mx-auto w-full max-w-[240px] overflow-hidden rounded-lg border border-border max-sm:order-first max-sm:max-w-[180px]">
        {card}
      </div>

      {createPortal(
        <div data-print-sheet ref={sheet} className="hidden print:block">
          <style>{PRINT_CSS}</style>
          {format === 'poster' ? (
            <div className="w-[210mm]">{card}</div>
          ) : (
            <div className="grid w-[210mm] grid-cols-2">
              {['a', 'b', 'c', 'd'].map((slot) => (
                <div key={slot} className="outline-dashed outline-1 outline-input">
                  {card}
                </div>
              ))}
            </div>
          )}
        </div>,
        document.body,
      )}
    </div>
  )
}
