import type { ReactNode } from 'react'
import type { Copy } from './copy'
import { BoxArt } from './games/box-art'
import { GameShell, gameButton } from './games/game-shell'
import { LazyGame } from './games/lazy-game'
import type { GameKind } from './games/live-game'
import { SlotsArt } from './games/slots-art'
import { WheelArt, WheelPointer } from './games/wheel-art'
import type { Lang } from './text'
import { TRADE_COPY } from './trades'
import { H2, LEAD, WRAP } from './ui'

export function GamesSection({ lang, copy }: { lang: Lang; copy: Copy }) {
  const { games, play } = copy
  const { prizes } = TRADE_COPY[lang].cafe
  const button = (label: string) => <span className={gameButton}>{label}</span>

  // Still pictures of each game, replaced in place by the playable ones
  const stills: Record<GameKind, { block: string; picture: ReactNode }> = {
    wheel: {
      block: 'bg-azure',
      picture: (
        <GameShell action={button(play.spin)}>
          <div className="relative size-[256px]">
            <WheelPointer />
            <WheelArt prizes={prizes} retry={play.retry} />
          </div>
        </GameShell>
      ),
    },
    slots: {
      block: 'bg-amber',
      picture: (
        <GameShell short action={button(play.pull)}>
          <SlotsArt strips={prizes.slice(0, 3).map((prize) => [prize.emoji])} />
        </GameShell>
      ),
    },
    box: {
      block: 'bg-coral',
      picture: (
        <GameShell short action={<p className="text-base font-semibold">{play.pick}</p>}>
          <div className="grid w-full max-w-[300px] grid-cols-3 gap-4">
            <BoxArt />
            <BoxArt />
            <BoxArt />
          </div>
        </GameShell>
      ),
    },
  }

  return (
    <section id="games" className="scroll-mt-16 py-20 lg:py-28">
      <div className={WRAP}>
        <h2 className={H2}>{games.title}</h2>
        <p className={LEAD}>{games.lead}</p>
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:mt-12 lg:grid-cols-3">
          {(['wheel', 'slots', 'box'] as const).map((kind) => (
            <article
              key={kind}
              className={`${stills[kind].block} overflow-hidden rounded-2xl px-6 pb-8 pt-7 md:last:col-span-2 lg:last:col-span-1`}
            >
              <h3 className="text-2xl">{games[kind].name}</h3>
              <p className="mt-1 font-medium lg:min-h-[3rem]">{games[kind].text}</p>
              <div className="mt-6">
                <LazyGame kind={kind} lang={lang} copy={play}>
                  {stills[kind].picture}
                </LazyGame>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
