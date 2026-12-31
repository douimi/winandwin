'use client'

import { Button, Card, cn } from '@winandwin/ui'
import { Check } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { fetchCtas, type GameWithStats, updateGame } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantId, useMerchantSlug } from '@/lib/merchant-context'
import { getPlayerUrl, getQrImageUrl } from '@/lib/player-url'
import { errorText } from '../games/editor/api-error'
import { EDITOR_TEXT } from '../games/editor/text'
import { PrintDialog } from '../settings/print-dialog'
import { HOME_TEXT } from './text'

type StepId = 'create' | 'live' | 'actions' | 'place' | 'play'

/** Shown until the first play. Only "place" is on the merchant's word: we cannot see their tables. */
export function StartGuide({ games }: { games: GameWithStats[] }) {
  const { lang } = useApp()
  const t = HOME_TEXT[lang]
  const router = useRouter()
  const merchantId = useMerchantId()
  const slug = useMerchantSlug()
  const placedKey = `winandwin_qr_placed_${merchantId}`
  const [hasActions, setHasActions] = useState<boolean | null>(null)
  const [placed, setPlaced] = useState(false)
  const [printing, setPrinting] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    try {
      setPlaced(localStorage.getItem(placedKey) === '1')
    } catch {
      // Storage blocked: the step simply stays to do
    }
    fetchCtas(merchantId)
      .then((ctas) => setHasActions(ctas.some((cta) => cta.enabled)))
      .catch(() => setHasActions(false))
  }, [merchantId, placedKey])

  const live = games.some((g) => g.status === 'active')
  const newest = games[0]
  const steps: { id: StepId; done: boolean }[] = [
    { id: 'create', done: games.length > 0 },
    { id: 'live', done: live },
    { id: 'actions', done: hasActions === true },
    { id: 'place', done: placed },
    { id: 'play', done: false },
  ]
  const current = steps.find((s) => !s.done)?.id

  async function putLive() {
    if (!newest) return
    setBusy(true)
    setError(null)
    try {
      await updateGame(newest.id, { status: 'active' })
      router.refresh()
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  function markPlaced() {
    setPlaced(true)
    try {
      localStorage.setItem(placedKey, '1')
    } catch {
      // Remembered for this visit only
    }
  }

  function action(id: StepId) {
    const label = t.steps[id].cta
    if (id === 'live') {
      return (
        <Button type="button" className="h-11" onClick={putLive} disabled={busy}>
          {label}
        </Button>
      )
    }
    if (id === 'place') {
      return (
        <>
          <Button type="button" className="h-11" onClick={() => setPrinting(true)}>
            {label}
          </Button>
          <Button type="button" variant="outline" className="h-11" onClick={markPlaced}>
            <Check />
            {t.steps.place.done}
          </Button>
        </>
      )
    }
    if (id === 'play') {
      return slug ? (
        <Button asChild className="h-11">
          <a href={getPlayerUrl(slug)} target="_blank" rel="noopener noreferrer">
            {label}
          </a>
        </Button>
      ) : null
    }
    return (
      <Button asChild className="h-11">
        <Link href={id === 'create' ? '/dashboard/games/new' : '/dashboard/ctas'}>{label}</Link>
      </Button>
    )
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-xl">{t.guide}</h2>
        <p className="text-sm font-semibold tabular-nums text-muted-foreground">
          {t.guideCount(steps.filter((s) => s.done).length, steps.length)}
        </p>
      </div>
      <ol className="mt-4 space-y-1">
        {steps.map(({ id, done }, i) => {
          const isCurrent = id === current
          return (
            <li key={id} className={cn('flex gap-4 rounded-xl px-3 py-3', isCurrent && 'bg-background py-4')}>
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold',
                  done
                    ? 'bg-success-soft text-success'
                    : isCurrent
                      ? 'bg-foreground text-background'
                      : 'bg-secondary text-muted-foreground',
                )}
              >
                {done ? <Check aria-label={t.done} className="size-4" /> : i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className={cn('pt-1 font-semibold', !isCurrent && 'text-muted-foreground')}>{t.steps[id].title}</p>
                {isCurrent && (
                  <>
                    <p className="mt-0.5 max-w-[56ch] text-[15px] text-muted-foreground">{t.steps[id].body}</p>
                    <div className="mt-3 flex flex-wrap gap-2">{action(id)}</div>
                    {error !== null && (
                      <p role="alert" className="mt-2 text-sm text-destructive">
                        {errorText(error, EDITOR_TEXT[lang])}
                      </p>
                    )}
                  </>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      {slug && <PrintDialog qrSrc={getQrImageUrl(slug, 'svg')} open={printing} onClose={() => setPrinting(false)} />}
    </Card>
  )
}
