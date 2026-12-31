'use client'

import { Button, cn } from '@winandwin/ui'
import { Printer } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { fetchCtas, updateGame } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantId, useMerchantSlug } from '@/lib/merchant-context'
import { getQrImageUrl } from '@/lib/player-url'
import { PrintDialog } from '../../settings/print-dialog'
import { QR_TEXT } from '../../settings/qr-text'
import { errorText } from '../editor/api-error'
import { EDITOR_TEXT } from '../editor/text'

/** The box opens on the QR code when the game goes live. */
const BLOCKS = [
  { colour: 'bg-coral', open: '-translate-x-[70%] -translate-y-[70%] -rotate-12' },
  { colour: 'bg-azure', open: 'translate-x-[70%] -translate-y-[70%] rotate-12' },
  { colour: 'bg-amber', open: '-translate-x-[70%] translate-y-[70%] rotate-12' },
  { colour: 'bg-raspberry', open: 'translate-x-[70%] translate-y-[70%] -rotate-12' },
]

export function CreatedPanel({ gameId, gameName }: { gameId: string; gameName: string }) {
  const { lang } = useApp()
  const t = EDITOR_TEXT[lang]
  const slug = useMerchantSlug()
  const [live, setLive] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [printing, setPrinting] = useState(false)
  const [qrReady, setQrReady] = useState(false)
  const merchantId = useMerchantId()
  // The API refuses to play a game when the shop asks for no action
  const [needsAction, setNeedsAction] = useState(false)
  useEffect(() => {
    fetchCtas(merchantId)
      .then((ctas) => setNeedsAction(!ctas.some((cta) => cta.enabled)))
      .catch(() => undefined)
  }, [merchantId])
  const qrSrc = slug ? getQrImageUrl(slug, 'svg', gameId) : null
  const boxOpen = live && qrReady

  async function goLive() {
    setBusy(true)
    setError(null)
    try {
      await updateGame(gameId, { status: 'active' })
      setLive(true)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-8 text-center">
      <div className="relative size-56">
        {qrSrc && (
          <img
            src={qrSrc}
            alt={QR_TEXT[lang].alt(gameName)}
            aria-hidden={!boxOpen}
            // From the browser cache the load event can fire before React listens
            ref={(img) => {
              if (img?.complete) setQrReady(true)
            }}
            onLoad={() => setQrReady(true)}
            className={cn('size-full rounded-xl bg-white transition-opacity duration-300', !boxOpen && 'opacity-0')}
          />
        )}
        <div aria-hidden="true" className="absolute inset-0 grid grid-cols-2 gap-3">
          {BLOCKS.map(({ colour, open }) => (
            <span
              key={colour}
              className={cn(
                'rounded-xl transition-[transform,opacity] duration-700 ease-out',
                colour,
                boxOpen && ['opacity-0', open],
              )}
            />
          ))}
        </div>
      </div>

      <div aria-live="polite" className="mt-8">
        <h1 className="text-3xl">{live ? t.liveTitle : t.createdTitle}</h1>
        <p className="mt-2 text-[15px] text-muted-foreground">{!live ? t.createdBody : needsAction ? t.needActionBody : t.liveBody}</p>
      </div>
      {error !== null && (
        <p role="alert" className="mt-4 text-[15px] text-destructive">
          {errorText(error, t)}
        </p>
      )}

      <div className="mt-6 flex w-full flex-col gap-2">
        {live && needsAction && (
          <Button asChild size="lg">
            <Link href="/dashboard/ctas">{t.chooseActions}</Link>
          </Button>
        )}
        {live && qrSrc ? (
          <Button type="button" size="lg" variant={needsAction ? 'outline' : 'default'} onClick={() => setPrinting(true)}>
            <Printer />
            {QR_TEXT[lang].print}
          </Button>
        ) : (
          <Button type="button" size="lg" onClick={goLive} disabled={busy || live}>
            {busy ? t.goingLive : t.goLive}
          </Button>
        )}
        <Button asChild variant="ghost" size="lg">
          <Link href={`/dashboard/games/${gameId}`}>{live ? t.openGame : t.later}</Link>
        </Button>
      </div>

      {qrSrc && (
        <PrintDialog qrSrc={qrSrc} gameName={gameName} open={printing} onClose={() => setPrinting(false)} />
      )}
    </div>
  )
}
