'use client'

import { Button, Card } from '@winandwin/ui'
import { Pencil, Ticket } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { EmptyState, GameTile, PageHeader } from '@/components/app-ui'
import type { GameWithStats, StatsOverview, UsageStats } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantId, useMerchantSlug } from '@/lib/merchant-context'
import { hasFeature } from '@/lib/tier-features'
import { Figures, Quota } from './home/figures'
import { StartGuide } from './home/start-guide'
import { formatNumber, HOME_TEXT, type HomeText } from './home/text'
import { WeekChart } from './home/week-chart'
import { QrPanel } from './settings/qr-panel'

interface DashboardOverviewProps {
  stats: StatsOverview | null
  games: GameWithStats[]
  usage: UsageStats | null
  apiOffline: boolean
  merchantTier: string
}

/** How is my game doing, and what do I do next? The title answers first. */
export function DashboardOverview({ stats, games, usage, apiOffline, merchantTier }: DashboardOverviewProps) {
  const t = HOME_TEXT[useApp().lang]
  const router = useRouter()
  const merchantId = useMerchantId()

  if (!merchantId) {
    return (
      <EmptyState
        title={t.noShop}
        action={
          <Button asChild>
            <Link href="/admin">{t.openAdmin}</Link>
          </Button>
        }
      >
        {t.noShopBody}
      </EmptyState>
    )
  }

  if (apiOffline || !stats) {
    return (
      <EmptyState title={t.offline} action={<Button onClick={() => router.refresh()}>{t.retry}</Button>}>
        {t.offlineBody}
      </EmptyState>
    )
  }

  const live = games.filter((g) => g.status === 'active')
  const main = live.find((g) => g.isMain) ?? live[0]
  const starting = stats.gamesPlayed === 0
  const { title, intro, action } = headline(t, games.length, live.length, starting, main?.name ?? '')
  const showWeek = !starting && hasFeature(merchantTier, 'analytics.weeklyChart')

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={intro} actions={action} />
      {starting && <StartGuide games={games} />}

      <div className="grid gap-4 xl:grid-cols-5 lg:gap-6">
        {main && (
          <div className={starting ? 'xl:col-span-5' : 'xl:col-span-3'}>
            <MainGame game={main} />
          </div>
        )}
        {!starting && (
          <div className={main ? 'grid xl:col-span-2' : 'grid xl:col-span-5'}>
            <Figures stats={stats} />
          </div>
        )}
        {showWeek && <WeekChart className="xl:col-span-3" />}
        {usage && (!starting || usage.tier === 'free') && (
          <div className={showWeek ? 'grid xl:col-span-2' : 'grid xl:col-span-5'}>
            <Quota usage={usage} />
          </div>
        )}
      </div>
    </div>
  )
}

function headline(
  t: HomeText,
  gameCount: number,
  liveCount: number,
  starting: boolean,
  mainName: string,
): { title: string; intro: string; action?: ReactNode } {
  if (gameCount === 0) return { title: t.titleNoGame, intro: t.introNoGame }
  if (liveCount === 0) {
    return {
      title: t.titleNoneLive,
      intro: t.introNoneLive,
      action: !starting && (
        <Button asChild className="h-11">
          <Link href="/dashboard/games">{t.chooseGame}</Link>
        </Button>
      ),
    }
  }
  return {
    title: liveCount === 1 ? t.titleLive : t.titleManyLive(liveCount),
    intro: starting ? t.introWaiting : t.introLive(mainName),
    action: !starting && (
      <Button asChild className="h-11">
        <Link href="/dashboard/coupons">
          <Ticket />
          {t.redeem}
        </Link>
      </Button>
    ),
  }
}

function MainGame({ game }: { game: GameWithStats }) {
  const { lang } = useApp()
  const t = HOME_TEXT[lang]
  const slug = useMerchantSlug()
  const figures = [
    [t.gamePlays, game.totalPlays],
    [t.gameWins, game.totalWins],
    [t.gamePrizes, game.prizes],
  ] as const
  return (
    <Card className="flex h-full flex-col p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-4">
        <GameTile type={game.type} className="size-14" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl">{game.name}</h2>
          <p className="text-sm text-muted-foreground">{t.mainGame}</p>
        </div>
        <Button asChild variant="ghost" className="h-11 px-3">
          <Link href={`/dashboard/games/${game.id}`} aria-label={t.edit}>
            <Pencil />
            <span className="hidden sm:inline">{t.edit}</span>
          </Link>
        </Button>
      </div>
      {slug && <QrPanel merchantSlug={slug} />}
      <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-border pt-5 xl:mt-auto">
        {figures.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-display text-2xl font-bold tabular-nums">{formatNumber(value, lang)}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
