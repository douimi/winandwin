'use client'

import { Button } from '@winandwin/ui'
import { Plus } from 'lucide-react'
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { EmptyState, PageHeader } from '@/components/app-ui'
import { fetchGames, type GameWithStats, updateGame, updateMerchant } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantId, useMerchantSlug } from '@/lib/merchant-context'
import { Modal } from '../../modal'
import { QrPanel } from '../settings/qr-panel'
import { GameRow } from './game-row'
import { LIST_TEXT } from './list-text'
import { MainLinkPanel } from './main-link-panel'
import { TierLimitBanner } from './tier-limit-banner'

interface Notice {
  text: string
  error?: boolean
  undo?: () => void
}

export function GameList() {
  const t = LIST_TEXT[useApp().lang]
  const merchantId = useMerchantId()
  const slug = useMerchantSlug()
  const [games, setGames] = useState<GameWithStats[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [qrGame, setQrGame] = useState<GameWithStats | null>(null)

  const load = useCallback(async () => {
    if (!merchantId) return setGames([])
    setFailed(false)
    try {
      setGames(await fetchGames(merchantId))
    } catch {
      setFailed(true)
    }
  }, [merchantId])

  useEffect(() => {
    load()
  }, [load])

  /** Apply a change, then reload: pausing or activating can also move the main link. */
  async function apply(gameId: string, change: () => Promise<unknown>, done: Notice) {
    setBusyId(gameId)
    setNotice(null)
    try {
      await change()
      setGames(await fetchGames(merchantId))
      setNotice(done)
    } catch {
      setNotice({ text: t.actionError, error: true })
    } finally {
      setBusyId(null)
    }
  }

  function setStatus(game: GameWithStats, status: string) {
    const live = status === 'active'
    // Pausing the main game can hand the link to another one: undo gives it back
    const restore = async () => {
      await updateGame(game.id, { status: 'active' })
      if (game.isMain) await updateMerchant(merchantId, { defaultGameId: game.id })
    }
    return apply(game.id, () => updateGame(game.id, { status }), {
      text: live ? t.nowLive(game.name) : t.nowPaused(game.name),
      undo: live ? undefined : () => apply(game.id, restore, { text: t.nowLive(game.name) }),
    })
  }

  function setMain(game: GameWithStats) {
    return apply(game.id, () => updateMerchant(merchantId, { defaultGameId: game.id }), {
      text: t.nowMain(game.name),
    })
  }

  const isEmpty = games?.length === 0

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.title}
        description={isEmpty ? undefined : t.intro}
        actions={
          !isEmpty && (
            <Button asChild className="h-11">
              <Link href="/dashboard/games/new">
                <Plus />
                {t.create}
              </Link>
            </Button>
          )
        }
      />

      {failed && games === null ? (
        <EmptyState title={t.loadError} action={<Button onClick={load}>{t.retry}</Button>}>
          {t.loadErrorBody}
        </EmptyState>
      ) : games === null ? (
        <ListSkeleton />
      ) : isEmpty ? (
        <EmptyState
          title={t.emptyTitle}
          action={
            <Button asChild size="lg">
              <Link href="/dashboard/games/new">{t.createFirst}</Link>
            </Button>
          }
        >
          {t.emptyBody}
        </EmptyState>
      ) : (
        <>
          <TierLimitBanner gameCount={games.length} />
          {slug && <MainLinkPanel slug={slug} games={games} busy={busyId !== null} onChoose={setMain} />}

          <div role="status" className="empty:hidden">
            {notice && (
              <p
                className={`flex min-h-12 items-center justify-between gap-3 rounded-lg px-4 py-2 text-sm font-medium ${
                  notice.error ? 'bg-destructive-soft text-destructive' : 'bg-foreground text-background'
                }`}
              >
                {notice.text}
                {notice.undo && (
                  <button type="button" onClick={notice.undo} className="min-h-10 shrink-0 px-2 font-semibold underline underline-offset-4">
                    {t.undo}
                  </button>
                )}
              </p>
            )}
          </div>

          <ul className="space-y-3">
            {games.map((game) => (
              <GameRow
                key={game.id}
                game={game}
                busy={busyId === game.id}
                onStatus={(status) => setStatus(game, status)}
                onQr={slug ? () => setQrGame(game) : undefined}
              />
            ))}
          </ul>
        </>
      )}

      <Modal title={qrGame?.name ?? ''} open={qrGame !== null} onClose={() => setQrGame(null)} className="max-w-2xl">
        {slug && qrGame && (
          <QrPanel
            merchantSlug={slug}
            gameId={qrGame.id}
            gameName={qrGame.name}
            inactive={qrGame.status !== 'active'}
          />
        )}
      </Modal>
    </div>
  )
}

function ListSkeleton() {
  const { txt } = useApp()
  return (
    <div className="space-y-3" role="status" aria-label={txt.commonLoading}>
      <div className="skeleton mb-6 h-48 rounded-xl! sm:h-44" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="skeleton h-40 rounded-xl! sm:h-24" />
      ))}
    </div>
  )
}
