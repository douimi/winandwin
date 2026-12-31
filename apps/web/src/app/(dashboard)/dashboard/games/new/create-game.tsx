'use client'

import { Button, cn } from '@winandwin/ui'
import { Eye, Plus } from 'lucide-react'
import Link from 'next/link'
import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { PageHeader } from '@/components/app-ui'
import { createGame, fetchGames } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantId, useMerchantTier } from '@/lib/merchant-context'
import { hasFeature } from '@/lib/tier-features'
import { Modal } from '../../../modal'
import { errorText, isPlanLimit } from '../editor/api-error'
import { BackLink } from '../editor/back-link'
import { GameTextFields, type GameType, GameTypePicker, WinRateField } from '../editor/game-fields'
import { averageWins, toWholeCustomers } from '../editor/odds'
import { OddsPanel } from '../editor/odds-panel'
import { PrizeCard } from '../editor/prize-card'
import { findPrizeProblem, newPrize, type PrizeDraft, toNewPrizePayload } from '../editor/prize-model'
import { starterPrizes } from '../editor/starter-prizes'
import { EDITOR_TEXT } from '../editor/text'
import { useShop } from '../editor/use-shop'
import { DEFAULT_LOOK } from '../preview/look'
import { PhonePreview } from '../preview/phone-preview'
import { TierLimitBanner } from '../tier-limit-banner'
import { CreatedPanel } from './created-panel'

const LAST_STEP = 2

export function CreateGame() {
  const { lang } = useApp()
  const t = EDITOR_TEXT[lang]
  const merchantId = useMerchantId()
  const tier = useMerchantTier()
  const shop = useShop()

  const [type, setType] = useState<GameType>('wheel')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [winRate, setWinRate] = useState(30)
  // Null until the merchant changes something: the ideas for their trade are shown
  const [edited, setEdited] = useState<PrizeDraft[] | null>(null)
  const ideas = useMemo(() => (shop ? starterPrizes(shop.category, lang) : []), [shop, lang])
  const prizes = edited ?? ideas

  const [step, setStep] = useState(0) // phones show one step at a time
  const [openKey, setOpenKey] = useState<string | null>(null)
  const [checked, setChecked] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [gameCount, setGameCount] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [createdId, setCreatedId] = useState<string | null>(null)

  useEffect(() => {
    fetchGames(merchantId)
      .then((games) => setGameCount(games.length))
      .catch(() => undefined) // only used for a warning, the API checks the limit
  }, [merchantId])

  const wins = toWholeCustomers(averageWins(winRate, prizes))
  const nameMissing = !name.trim()

  function changePrize(key: string, patch: Partial<PrizeDraft>) {
    setEdited(prizes.map((p) => (p.key === key ? { ...p, ...patch } : p)))
  }

  function addPrize() {
    const prize = newPrize()
    setEdited([...prizes, prize])
    setOpenKey(prize.key)
  }

  function goTo(next: number) {
    setStep(next)
    window.scrollTo({ top: 0 })
  }

  /** First step with something missing, or null. Also shows where. */
  function findProblemStep(): number | null {
    const badPrize = prizes.find((p) => findPrizeProblem(p))
    if (badPrize) setOpenKey(badPrize.key)
    if (nameMissing) return 0
    return badPrize ? 1 : null
  }

  function next() {
    const problem = findProblemStep()
    setChecked(problem !== null && problem <= step)
    if (problem === null || problem > step) goTo(step + 1)
  }

  async function submit() {
    const problem = findProblemStep()
    setChecked(problem !== null)
    if (problem !== null) {
      setStep(problem)
      requestAnimationFrame(() => {
        const field = document.querySelector<HTMLElement>('[aria-invalid="true"]')
        field?.scrollIntoView({ block: 'center' })
        field?.focus({ preventScroll: true })
      })
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      const game = await createGame({
        merchantId,
        type,
        name: name.trim(),
        description: (hasFeature(tier, 'game.description') && description.trim()) || undefined,
        config: { prizes: prizes.map(toNewPrizePayload), globalWinRate: winRate },
      })
      setCreatedId(game.id)
      window.scrollTo({ top: 0 })
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  if (createdId) return <CreatedPanel gameId={createdId} gameName={name.trim()} />

  const phone = (
    <div>
      <PhonePreview
        type={type}
        shopName={shop?.name ?? ''}
        gameName={name}
        description={description}
        prizes={prizes}
        globalWinRate={winRate}
        look={shop?.look ?? DEFAULT_LOOK}
      />
      <p className="mt-3 text-center text-sm text-muted-foreground">{t.previewNote}</p>
    </div>
  )

  return (
    <div>
      <BackLink />
      <PageHeader title={t.createTitle} description={t.createIntro} />
      <div className="mt-4 empty:hidden">
        <TierLimitBanner gameCount={gameCount} />
      </div>

      <div className="mt-6 grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px] 2xl:gap-12">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            // Enter on a phone moves on; from `xl` every step is on screen
            const oneStepAtATime = !window.matchMedia('(min-width: 80rem)').matches
            if (oneStepAtATime && step < LAST_STEP) next()
            else submit()
          }}
        >
          <StepBar step={step} />
          <div className="space-y-10">
            <Step index={0} current={step} title={t.stepGame}>
              <div className="space-y-6 rounded-xl border border-border bg-card p-4 sm:p-6">
                <GameTypePicker value={type} onChange={setType} />
                <GameTextFields
                  name={name}
                  description={description}
                  onName={setName}
                  onDescription={setDescription}
                  nameMissing={checked && nameMissing}
                  shopDescription={shop?.look.shopDescription}
                />
              </div>
            </Step>

            <Step index={1} current={step} title={t.stepPrizes} intro={edited ? undefined : t.ideas}>
              {shop === null ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="skeleton h-[88px] rounded-xl!" />
                  ))}
                </div>
              ) : (
                <ul className="space-y-3">
                  {prizes.map((prize, i) => (
                    <PrizeCard
                      key={prize.key}
                      prize={prize}
                      winsPerHundred={wins[i] ?? 0}
                      open={openKey === prize.key}
                      onToggle={() => setOpenKey(openKey === prize.key ? null : prize.key)}
                      onChange={(patch) => changePrize(prize.key, patch)}
                      onRemove={
                        prizes.length > 1 ? () => setEdited(prizes.filter((p) => p.key !== prize.key)) : undefined
                      }
                      problem={checked ? findPrizeProblem(prize) : null}
                    />
                  ))}
                </ul>
              )}
              <Button type="button" variant="outline" className="mt-3 h-11 w-full sm:w-auto" onClick={addPrize}>
                <Plus />
                {t.addPrize}
              </Button>
            </Step>

            <Step index={2} current={step} title={t.stepOdds}>
              <OddsPanel globalWinRate={winRate} prizes={prizes}>
                <WinRateField value={winRate} onChange={setWinRate} />
              </OddsPanel>
            </Step>
          </div>

          {error !== null && (
            <p role="alert" className="mt-6 rounded-lg bg-destructive-soft px-4 py-3 text-[15px] text-destructive">
              {errorText(error, t)}{' '}
              {isPlanLimit(error) && (
                <Link href="/dashboard/upgrade" className="font-semibold underline underline-offset-4">
                  {t.seePlans}
                </Link>
              )}
            </p>
          )}

          <Button type="submit" size="lg" className="mt-8 hidden min-w-56 xl:inline-flex" disabled={submitting || !shop}>
            {submitting ? t.creating : t.create}
          </Button>

          <div className="sticky bottom-0 -mx-4 mt-8 flex gap-2 border-t border-border bg-card px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10 xl:hidden">
            {step > 0 && (
              <Button type="button" variant="ghost" className="h-12 px-3" onClick={() => goTo(step - 1)}>
                {t.previous}
              </Button>
            )}
            <Button type="button" variant="outline" className="h-12" onClick={() => setPreviewOpen(true)}>
              <Eye />
              {t.preview}
            </Button>
            <Button type="submit" className="h-12 flex-1 text-base" disabled={submitting || !shop}>
              {step < LAST_STEP ? t.next : submitting ? t.creating : t.create}
            </Button>
          </div>
        </form>

        <aside aria-label={t.preview} className="hidden xl:block">
          <div className="sticky top-8">{phone}</div>
        </aside>
      </div>

      <Modal title={t.preview} open={previewOpen} onClose={() => setPreviewOpen(false)}>
        {phone}
      </Modal>
    </div>
  )
}

function StepBar({ step }: { step: number }) {
  const t = EDITOR_TEXT[useApp().lang]
  return (
    <div className="mb-5 xl:hidden">
      <p className="text-sm font-medium text-muted-foreground">{t.stepOf(step + 1, LAST_STEP + 1)}</p>
      <div aria-hidden="true" className="mt-2 grid grid-cols-3 gap-1.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className={cn('h-1.5 rounded-full', i <= step ? 'bg-foreground' : 'bg-input')} />
        ))}
      </div>
    </div>
  )
}

function Step({
  index,
  current,
  title,
  intro,
  children,
}: { index: number; current: number; title: string; intro?: string; children: ReactNode }) {
  return (
    <section className={cn(index !== current && 'hidden xl:block')}>
      <h2 className="text-xl">
        <span className="mr-2 hidden text-muted-foreground xl:inline">{index + 1}.</span>
        {title}
      </h2>
      {intro && <p className="mt-1 max-w-[60ch] text-[15px] text-muted-foreground">{intro}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}
