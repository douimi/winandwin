'use client'

import { Button, Card, CardContent, CardHeader, CardTitle } from '@winandwin/ui'
import { useState } from 'react'
import { useApp } from '@/lib/i18n/app-lang-context'
import { getPlayerUrl, getQrImageUrl } from '@/lib/player-url'

interface Props {
  merchantSlug: string
  /** Show the link of this game; omit for the merchant's main link */
  gameId?: string
  /** The game is not active, so its link does not work yet */
  inactive?: boolean
}

export function QRSection({ merchantSlug, gameId, inactive }: Props) {
  const { lang } = useApp()
  const fr = lang === 'fr'
  const [copied, setCopied] = useState(false)
  const playerUrl = getPlayerUrl(merchantSlug, gameId)
  const filename = gameId ? `qr-${merchantSlug}-${gameId.slice(0, 8)}` : `qr-${merchantSlug}`

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(playerUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked: the link is displayed above and can be selected
    }
  }

  const title = gameId
    ? fr
      ? 'Lien et QR code de ce jeu'
      : 'Link and QR code for this game'
    : fr
      ? 'Lien principal et QR code'
      : 'Main link and QR code'

  const help = gameId
    ? fr
      ? 'Ce lien ouvre toujours ce jeu, même si vous en créez ou activez d’autres.'
      : 'This link always opens this game, even if you create or activate others.'
    : fr
      ? 'Ce lien ouvre le jeu marqué « Lien principal » dans la page Jeux. Vous pouvez en changer sans réimprimer le QR code.'
      : 'This link opens the game marked "Main link" on the Games page. You can switch games without reprinting the QR code.'

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="h-48 w-48 shrink-0 rounded-lg border bg-white p-2">
            <img
              src={getQrImageUrl(merchantSlug, 'png', gameId)}
              alt="QR code"
              className="h-full w-full"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <p className="break-all rounded-md bg-muted px-3 py-2 font-mono text-sm">{playerUrl}</p>
            {inactive && (
              <p className="text-sm text-amber-800">
                {fr
                  ? 'Ce jeu n’est pas actif : activez-le pour que le lien fonctionne.'
                  : 'This game is not active: activate it for the link to work.'}
              </p>
            )}
            <p className="text-xs text-muted-foreground">{help}</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="outline" size="sm">
                <a href={getQrImageUrl(merchantSlug, 'png', gameId)} download={`${filename}.png`}>
                  {fr ? 'Télécharger PNG' : 'Download PNG'}
                </a>
              </Button>
              <Button asChild variant="outline" size="sm">
                <a href={getQrImageUrl(merchantSlug, 'svg', gameId)} download={`${filename}.svg`}>
                  {fr ? 'Télécharger SVG' : 'Download SVG'}
                </a>
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={copyLink}>
                {copied ? (fr ? 'Copié !' : 'Copied!') : fr ? 'Copier le lien' : 'Copy link'}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
