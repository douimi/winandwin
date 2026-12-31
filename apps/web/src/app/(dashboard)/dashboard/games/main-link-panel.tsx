'use client'

import { Button, cn } from '@winandwin/ui'
import { Check, QrCode } from 'lucide-react'
import { useState } from 'react'
import { GameTile } from '@/components/app-ui'
import type { GameWithStats } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { getPlayerUrl, getQrImageUrl } from '@/lib/player-url'
import { Modal } from '../../modal'
import { QrPanel } from '../settings/qr-panel'
import { LIST_TEXT } from './list-text'

/** The one QR code already on the tables, and the live game it opens. */
export function MainLinkPanel({
  slug,
  games,
  busy,
  onChoose,
}: { slug: string; games: GameWithStats[]; busy: boolean; onChoose: (game: GameWithStats) => void }) {
  const t = LIST_TEXT[useApp().lang]
  const [open, setOpen] = useState(false)
  const live = games.filter((g) => g.status === 'active')
  const main = live.find((g) => g.isMain)

  if (!main) {
    return (
      <div className="rounded-xl bg-warning-soft p-5 text-warning">
        <h2 className="text-lg">{t.mainNone}</h2>
        <p className="text-[15px]">{t.mainNoneBody}</p>
      </div>
    )
  }

  return (
    <section className="flex flex-col gap-5 rounded-xl bg-foreground p-5 text-background sm:flex-row sm:items-center sm:gap-6 sm:p-6">
      <img
        src={getQrImageUrl(slug, 'svg')}
        alt=""
        width={136}
        height={136}
        className="hidden size-34 shrink-0 rounded-lg bg-white sm:block"
      />
      <div className="min-w-0 flex-1">
        <h2 className="text-xl">{t.mainTitle}</h2>
        <p className="break-all text-sm text-background/75">{getPlayerUrl(slug).replace(/^https?:\/\//, '')}</p>

        {live.length > 1 ? (
          <fieldset className="mt-4" disabled={busy}>
            <legend className="mb-2 text-sm font-semibold">{t.mainChoose}</legend>
            <div className="flex flex-wrap gap-2">
              {live.map((game) => (
                <label
                  key={game.id}
                  className={cn(
                    'flex min-h-11 max-w-full cursor-pointer items-center gap-2.5 rounded-lg border-2 py-1.5 pl-1.5 pr-3 text-sm font-semibold transition-colors',
                    'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-white',
                    game.id === main.id ? 'border-white bg-white text-foreground' : 'border-white/30 hover:border-white/70',
                  )}
                >
                  <input
                    type="radio"
                    name="main-game"
                    className="sr-only"
                    checked={game.id === main.id}
                    onChange={() => onChoose(game)}
                  />
                  <GameTile type={game.type} className="size-8 rounded-md" />
                  <span className="truncate">{game.name}</span>
                  {game.id === main.id && <Check aria-hidden="true" className="size-4 shrink-0" />}
                </label>
              ))}
            </div>
          </fieldset>
        ) : (
          <p className="mt-3 text-[15px] font-semibold">{t.mainOpens(main.name)}</p>
        )}
        <p className="mt-3 text-sm text-background/75">{t.mainKeep}</p>
      </div>
      <Button type="button" variant="secondary" className="h-11 shrink-0 self-stretch sm:self-start" onClick={() => setOpen(true)}>
        <QrCode />
        {t.linkAndQr}
      </Button>

      <Modal title={t.mainTitle} open={open} onClose={() => setOpen(false)} className="max-w-2xl">
        <QrPanel merchantSlug={slug} />
      </Modal>
    </section>
  )
}
