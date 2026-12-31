'use client'

import { Button } from '@winandwin/ui'
import { useParams } from 'next/navigation'
import { EmptyState } from '@/components/app-ui'
import { useApp } from '@/lib/i18n/app-lang-context'
import { errorText } from '../editor/api-error'
import { BackLink } from '../editor/back-link'
import { EDITOR_TEXT } from '../editor/text'
import { GameEditor } from './game-editor'
import { useGame } from './use-game'

export default function GameDetailPage() {
  const { lang, txt } = useApp()
  const t = EDITOR_TEXT[lang]
  const gameId = useParams().id as string
  const { game, error, reload } = useGame(gameId)

  return (
    <div>
      <BackLink />
      {error ? (
        <EmptyState title={t.notFound} action={<Button onClick={reload}>{t.retry}</Button>}>
          {errorText(error, t)}
        </EmptyState>
      ) : game ? (
        <GameEditor key={game.id} initial={game} />
      ) : (
        <div role="status" aria-label={txt.commonLoading}>
          <div className="skeleton h-14 w-72 max-w-full" />
          <div className="mt-6 grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px] 2xl:gap-12">
            <div className="space-y-6">
              <div className="skeleton h-44 rounded-xl!" />
              <div className="skeleton h-72 rounded-xl!" />
              <div className="skeleton h-80 rounded-xl!" />
            </div>
            <div className="skeleton hidden h-[580px] rounded-[2.25rem]! xl:block" />
          </div>
        </div>
      )}
    </div>
  )
}
