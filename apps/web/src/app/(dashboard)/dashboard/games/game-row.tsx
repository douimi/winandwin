'use client'

import { Button } from '@winandwin/ui'
import { Pause, Play, QrCode } from 'lucide-react'
import Link from 'next/link'
import { GameTile, Pill } from '@/components/app-ui'
import type { GameWithStats } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { EDITOR_TEXT } from './editor/text'
import { LIST_TEXT } from './list-text'

export const STATUS_TONES = {
  active: 'success',
  draft: 'neutral',
  paused: 'warning',
  ended: 'neutral',
} as const

export function StatusPill({ status }: { status: string }) {
  const t = EDITOR_TEXT[useApp().lang]
  return (
    <Pill tone={STATUS_TONES[status as keyof typeof STATUS_TONES] ?? 'neutral'}>
      {t.statusLabels[status] ?? status}
    </Pill>
  )
}

export function GameRow({
  game,
  busy,
  onStatus,
  onQr,
}: { game: GameWithStats; busy: boolean; onStatus: (status: string) => void; onQr?: () => void }) {
  const { lang } = useApp()
  const t = LIST_TEXT[lang]
  const type = EDITOR_TEXT[lang].types[game.type as 'wheel']
  const live = game.status === 'active'
  const figures = [
    [game.totalPlays, t.plays],
    [game.totalWins, t.wins],
    [game.prizes, t.prizes],
  ] as const

  return (
    <li className="relative flex flex-col gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-input sm:p-5 xl:flex-row xl:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <GameTile type={game.type} className="size-14" />
        <div className="min-w-0">
          <h2 className="truncate text-lg leading-tight">
            {/* The whole row opens the game; the buttons sit above this link */}
            <Link href={`/dashboard/games/${game.id}`} className="after:absolute after:inset-0 after:rounded-xl">
              {game.name}
            </Link>
          </h2>
          <p className="truncate text-sm text-muted-foreground">{type?.name ?? game.type}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <StatusPill status={game.status} />
            {game.isMain && <Pill tone="brand">{t.main}</Pill>}
          </div>
        </div>
      </div>

      <dl className="grid shrink-0 grid-cols-3 gap-4 sm:w-64">
        {figures.map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-[13px] text-muted-foreground">{label}</dt>
            <dd className="font-display text-xl font-bold tabular-nums">
              {value.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB')}
            </dd>
          </div>
        ))}
      </dl>

      <div className="relative grid shrink-0 grid-cols-2 gap-2 sm:flex">
        {onQr && (
          <Button type="button" variant="outline" className="h-11" onClick={onQr}>
            <QrCode />
            {t.linkAndQr}
          </Button>
        )}
        <Button
          type="button"
          variant={live ? 'ghost' : 'ink'}
          className="h-11 xl:w-44"
          disabled={busy}
          onClick={() => onStatus(live ? 'paused' : 'active')}
        >
          {live ? <Pause /> : <Play />}
          {live ? t.pause : game.status === 'paused' ? t.resume : t.goLive}
        </Button>
      </div>
    </li>
  )
}
