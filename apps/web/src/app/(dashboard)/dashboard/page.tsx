import {
  fetchStatsOverview,
  fetchGames,
  fetchUsageStats,
  type StatsOverview,
  type GameWithStats,
  type UsageStats,
} from '@/lib/api'
import { getApiToken, getCurrentMerchant } from '@/lib/current-merchant'
import { requireSessionWithMerchant } from '@/lib/session'
import { DashboardOverview } from './dashboard-client'

export default async function DashboardPage() {
  const { session, merchantId } = await requireSessionWithMerchant()

  let stats: StatsOverview | null = null
  let games: GameWithStats[] = []
  let usage: UsageStats | null = null
  let apiOffline = false
  let merchantTier = 'free'

  if (merchantId) {
    try {
      const token = await getApiToken(session.user.id, merchantId)
      const [statsData, gamesData, usageData, merchantData] = await Promise.all([
        fetchStatsOverview(merchantId, token).catch(() => null),
        fetchGames(merchantId, token).catch(() => [] as GameWithStats[]),
        fetchUsageStats(merchantId, token).catch(() => null),
        getCurrentMerchant(session.user.id, merchantId),
      ])
      stats = statsData
      games = gamesData
      usage = usageData
      if (merchantData) merchantTier = merchantData.subscriptionTier
    } catch {
      apiOffline = true
    }
  }

  return (
    <DashboardOverview
      stats={stats}
      games={games}
      usage={usage}
      apiOffline={apiOffline}
      merchantTier={merchantTier}
    />
  )
}
