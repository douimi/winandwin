'use client'

import { Button, Card } from '@winandwin/ui'
import { ArrowUpRight, Eye, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { EmptyState, GameTile } from '@/components/app-ui'
import { deleteGame, type GameDetail } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantSlug } from '@/lib/merchant-context'
import { getPlayerUrl } from '@/lib/player-url'
import { Modal } from '../../../modal'
import { QRSection } from '../../settings/qr-section'
import { GameTextFields, WinRateField } from '../editor/game-fields'
import { averageWins, toWholeCustomers } from '../editor/odds'
import { OddsPanel } from '../editor/odds-panel'
import { PrizeCard } from '../editor/prize-card'
import { findPrizeProblem, type PrizeDraft } from '../editor/prize-model'
import { EDITOR_TEXT } from '../editor/text'
import { useShop } from '../editor/use-shop'
import { StatusPill } from '../game-row'
import { DEFAULT_LOOK } from '../preview/look'
import { PhonePreview } from '../preview/phone-preview'
import { ConfirmDialog, type Confirmation } from './confirm-dialog'
import { SaveBar } from './save-bar'
import { StatusCard } from './status-card'
import { useGameDraft } from './use-game-draft'

export function GameEditor({ initial }: { initial: GameDetail }) {
  const { lang } = useApp()
  const t = EDITOR_TEXT[lang]
  const router = useRouter()
  const slug = useMerchantSlug()
  const shop = useShop()
  const draft = useGameDraft(initial)
  const { settings, prizes, status, savedName } = draft

  const [openKey, setOpenKey] = useState<string | null>(null)
  const [checked, setChecked] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [ask, setAsk] = useState<Confirmation | null>(null)

  const wins = toWholeCustomers(averageWins(settings.winRate, prizes))
  const nameMissing = !settings.name.trim()

  /** False when something is missing: the field is shown instead. */
  function canSave(): boolean {
    const bad = draft.invalidPrize()
    setChecked(nameMissing || bad !== undefined)
    if (bad) setOpenKey(bad.key)
    if (!nameMissing && !bad) return true
    requestAnimationFrame(() => {
      const field = document.querySelector<HTMLElement>('[aria-invalid="true"]')
      field?.scrollIntoView({ block: 'center' })
      field?.focus({ preventScroll: true })
    })
    return false
  }

  function askRemovePrize(prize: PrizeDraft) {
    if (prize.id === null) return draft.remove(prize)
    setAsk({
      title: t.deletePrizeTitle(prize.name),
      body: <p>{t.deletePrizeBody}</p>,
      confirm: t.remove,
      destructive: true,
      action: () => draft.remove(prize),
    })
  }

  function askResetPrize(prize: PrizeDraft) {
    setAsk({
      title: t.resetTitle,
      body: <p>{t.resetBody}</p>,
      confirm: t.resetConfirm,
      action: () => draft.reset(prize),
    })
  }

  function askDeleteGame() {
    setAsk({
      title: t.deleteGameTitle(savedName),
      body: (
        <>
          <p>{t.deleteGameBody}</p>
          <p>{t.deleteGameHint}</p>
        </>
      ),
      confirm: t.remove,
      destructive: true,
      action: async () => {
        await deleteGame(initial.id)
        router.push('/dashboard/games')
      },
    })
  }

  const phone = (
    <div>
      <PhonePreview
        type={initial.type}
        shopName={shop?.name ?? ''}
        gameName={settings.name}
        description={settings.description}
        prizes={prizes}
        globalWinRate={settings.winRate}
        look={shop?.look ?? DEFAULT_LOOK}
      />
      <p className="mt-3 text-center text-sm text-muted-foreground">{t.previewNote}</p>
    </div>
  )

  return (
    <>
      <header className="flex flex-wrap items-center gap-4">
        <GameTile type={initial.type} className="size-14" />
        <div className="min-w-0 flex-1 basis-56">
          <h1 className="break-words text-3xl leading-tight">{savedName}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-[15px] text-muted-foreground">
            <StatusPill status={status} />
            {t.types[initial.type as 'wheel']?.name}
          </p>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          <Button type="button" variant="outline" className="h-11 flex-1 xl:hidden" onClick={() => setPreviewOpen(true)}>
            <Eye />
            {t.preview}
          </Button>
          {slug && status === 'active' && (
            <Button asChild variant="outline" className="h-11 flex-1">
              <a href={getPlayerUrl(slug, initial.id)} target="_blank" rel="noopener noreferrer">
                <ArrowUpRight />
                {t.tryAsCustomer}
              </a>
            </Button>
          )}
        </div>
      </header>

      <div className="mt-6 grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px] 2xl:gap-12">
        <div className="min-w-0 space-y-8">
          <StatusCard status={status} onChange={draft.changeStatus} />

          {slug && (
            <QRSection merchantSlug={slug} gameId={initial.id} gameName={savedName} inactive={status !== 'active'} />
          )}

          <section>
            <h2 className="text-xl">{t.stepPrizes}</h2>
            {prizes.length === 0 ? (
              <div className="mt-4">
                <EmptyState title={t.noPrizes}>{t.noPrizesBody}</EmptyState>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {prizes.map((prize, i) => (
                  <PrizeCard
                    key={prize.key}
                    prize={prize}
                    winsPerHundred={wins[i] ?? 0}
                    open={openKey === prize.key}
                    onToggle={() => setOpenKey(openKey === prize.key ? null : prize.key)}
                    onChange={(patch) => draft.change(prize.key, patch)}
                    onRemove={() => askRemovePrize(prize)}
                    problem={checked ? findPrizeProblem(prize) : null}
                    dirty={draft.isDirty(prize)}
                  >
                    {prize.totalWon > 0 && (
                      <Button type="button" variant="outline" className="h-11" onClick={() => askResetPrize(prize)}>
                        <RotateCcw />
                        {t.reset}
                      </Button>
                    )}
                  </PrizeCard>
                ))}
              </ul>
            )}
            <Button
              type="button"
              variant="outline"
              className="mt-3 h-11 w-full sm:w-auto"
              onClick={() => setOpenKey(draft.add())}
            >
              <Plus />
              {t.addPrize}
            </Button>
          </section>

          <section>
            <h2 className="text-xl">{t.stepOdds}</h2>
            <div className="mt-4">
              <OddsPanel globalWinRate={settings.winRate} prizes={prizes}>
                <WinRateField value={settings.winRate} onChange={(winRate) => draft.changeSettings({ winRate })} />
              </OddsPanel>
            </div>
          </section>

          <section>
            <h2 className="text-xl">{t.settingsTitle}</h2>
            <Card className="mt-4 space-y-6 p-5 sm:p-6">
              <GameTextFields
                name={settings.name}
                description={settings.description}
                onName={(name) => draft.changeSettings({ name })}
                onDescription={(description) => draft.changeSettings({ description })}
                nameMissing={checked && nameMissing}
                shopDescription={shop?.look.shopDescription}
              />
            </Card>
          </section>

          <Button
            type="button"
            variant="ghost"
            className="-ml-3 h-11 text-destructive hover:bg-destructive-soft"
            onClick={askDeleteGame}
          >
            <Trash2 />
            {t.deleteGame}
          </Button>
        </div>

        <aside aria-label={t.preview} className="hidden xl:block">
          <div className="sticky top-8">{phone}</div>
        </aside>
      </div>

      <SaveBar
        dirty={draft.dirty}
        saving={draft.saving}
        canSave={canSave}
        onSave={draft.save}
        onDiscard={() => {
          setChecked(false)
          draft.discard()
        }}
      />
      <Modal title={t.preview} open={previewOpen} onClose={() => setPreviewOpen(false)}>
        {phone}
      </Modal>
      <ConfirmDialog ask={ask} onClose={() => setAsk(null)} />
    </>
  )
}
