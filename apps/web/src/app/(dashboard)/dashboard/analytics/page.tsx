'use client'

import { Button, cn } from '@winandwin/ui'
import { useEffect, useState } from 'react'
import { EmptyState, PageHeader, Segmented } from '@/components/app-ui'
import { ProFeatureLock } from '@/components/pro-feature-lock'
import { fetchAnalytics, type AnalyticsData, type AnalyticsPeriod } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import type { Lang } from '@/lib/i18n/app-text'
import { useMerchantId, useMerchantTier } from '@/lib/merchant-context'
import { hasFeature } from '@/lib/tier-features'
import { actionName } from '../ctas/catalog'
import { ProHint } from '../settings/ui/pro-hint'
import { Bars } from './bars'
import { DailyChart } from './daily-chart'
import { actionsAnswer, playingAnswer, prizesAnswer, winsOf } from './insights'
import { MoreLink, Question, Trend } from './parts'
import { ANALYTICS_TEXT, type AnalyticsText } from './text'

const PERIODS: AnalyticsPeriod[] = ['today', 'week', 'month', 'all']

export default function AnalyticsPage() {
  const { lang } = useApp()
  const text = ANALYTICS_TEXT[lang]
  const merchantId = useMerchantId()
  const tier = useMerchantTier()
  const [period, setPeriod] = useState<AnalyticsPeriod>('month')
  const [attempt, setAttempt] = useState(0)
  // The period travels with the data: while a new one loads, the old answers stay true
  const [loaded, setLoaded] = useState<{ data: AnalyticsData; period: AnalyticsPeriod } | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  // biome-ignore lint/correctness/useExhaustiveDependencies: `attempt` retries
  useEffect(() => {
    if (!merchantId) return
    let cancelled = false
    setStatus('loading')
    fetchAnalytics(merchantId, period)
      .then((data) => {
        if (cancelled) return
        setLoaded({ data, period })
        setStatus('ready')
      })
      .catch(() => !cancelled && setStatus('error'))
    return () => {
      cancelled = true
    }
  }, [merchantId, period, attempt])

  const canPickPeriod = hasFeature(tier, 'analytics.periodSelector')

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title={text.title}
        description={text.description}
        actions={
          canPickPeriod && (
            <Segmented
              label={text.period}
              value={period}
              onChange={setPeriod}
              options={PERIODS.map((value) => ({ value, label: text.periods[value] }))}
            />
          )
        }
      />
      {!canPickPeriod && <ProHint text={text.periodLock} link={text.seePlans} />}

      {!merchantId ? (
        <EmptyState title={text.noMerchant} />
      ) : status === 'error' ? (
        <EmptyState
          title={text.loadError}
          action={<Button onClick={() => setAttempt(attempt + 1)}>{text.retry}</Button>}
        />
      ) : loaded ? (
        <div aria-busy={status === 'loading'} className={cn('transition-opacity', status === 'loading' && 'opacity-60')}>
          <Answers {...loaded} text={text} lang={lang} tier={tier} />
        </div>
      ) : (
        <AnalyticsSkeleton />
      )}
    </div>
  )
}

function Answers({
  data,
  period,
  text,
  lang,
  tier,
}: { data: AnalyticsData; period: AnalyticsPeriod; text: AnalyticsText; lang: Lang; tier: string }) {
  const { kpis } = data
  const days = (data.weeklyActivity ?? []).slice(-7)
  const isEmpty = kpis.gamesPlayed === 0 && kpis.totalPlayers === 0 && kpis.couponsRedeemed === 0

  // Nothing over the longest view we have, and nothing this week either
  if (isEmpty && (period === 'all' || period === 'month') && days.every((day) => day.count === 0)) {
    return (
      <EmptyState
        title={text.neverTitle}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild>
              <a href="/dashboard/settings#qr">{text.neverQr}</a>
            </Button>
            <Button asChild variant="outline">
              <a href="/dashboard/games">{text.neverGames}</a>
            </Button>
          </div>
        }
      >
        {text.neverBody}
      </EmptyState>
    )
  }

  const number = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB')
  const format = (n: number) => number.format(n)
  const compared = { period, text }
  const wins = winsOf(data)
  const showsPath = hasFeature(tier, 'analytics.funnel')
  const showsActions = hasFeature(tier, 'analytics.topActions')

  const players = (period === 'all' ? text.playing.allPlayers : text.playing.newPlayers)(
    format(kpis.totalPlayers),
    kpis.totalPlayers === 1,
  )
  const actions = data.topActions.map((action) => ({ ...action, name: actionName(typeOfLabel(action.label), lang) }))
  const prizes = [...data.prizePopularity].sort((a, b) => b.count - a.count)

  return (
    <div className="space-y-5">
      <Question
        title={text.playing.question}
        answer={playingAnswer(data, period, text, format)}
        note={
          <Trend
            value={kpis.totalPlayers}
            change={kpis.totalPlayersChange}
            lead={`${players},`}
            alone={players}
            {...compared}
          />
        }
      >
        <ProFeatureLock locked={!hasFeature(tier, 'analytics.weeklyChart')} label={text.playing.chartLock}>
          <DailyChart days={days} text={text} lang={lang} />
        </ProFeatureLock>
      </Question>

      <Question
        title={text.actions.question}
        answer={actionsAnswer(data, period, text, format, showsActions ? (actions[0]?.name ?? null) : null)}
        note={<Trend value={kpis.actionsCompleted} change={kpis.actionsCompletedChange} {...compared} />}
      >
        <div className="grid items-start gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <ProFeatureLock locked={!showsActions} label={text.actions.lock}>
            {actions.length > 0 && (
              <Bars
                max={actions[0]?.count ?? 0}
                format={format}
                rows={actions.map((action) => ({
                  key: action.label,
                  label: action.name,
                  value: action.count,
                  detail: text.actions.share(action.percentage),
                }))}
              />
            )}
          </ProFeatureLock>
          <div className="space-y-3">
            {kpis.actionsCompleted > 0 && <p className="text-sm text-muted-foreground">{text.actions.note}</p>}
            <MoreLink href="/dashboard/ctas">{text.actions.manage}</MoreLink>
          </div>
        </div>
      </Question>

      <Question
        title={text.prizes.question}
        answer={prizesAnswer(data, period, text, format, showsPath)}
        note={<Trend value={kpis.couponsRedeemed} change={kpis.couponsRedeemedChange} lead={showsPath ? text.prizes.trendLead : undefined} {...compared} />}
      >
        <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
          <div>
            <h3 className="mb-4 text-base">{text.prizes.path}</h3>
            <ProFeatureLock locked={!showsPath} label={text.prizes.pathLock}>
              <Bars
                max={Math.max(kpis.gamesPlayed, wins, kpis.couponsRedeemed)}
                format={format}
                rows={[
                  { key: 'plays', label: text.prizes.steps.plays, value: kpis.gamesPlayed },
                  { key: 'wins', label: text.prizes.steps.wins, value: wins },
                  { key: 'redeemed', label: text.prizes.steps.redeemed, value: kpis.couponsRedeemed },
                ]}
              />
              {period !== 'all' && kpis.couponsRedeemed > 0 && (
                <p className="mt-4 text-[13px] text-muted-foreground">{text.prizes.pathNote}</p>
              )}
            </ProFeatureLock>
          </div>
          <div>
            <h3 className="mb-4 text-base">{text.prizes.list}</h3>
            <ProFeatureLock locked={!hasFeature(tier, 'analytics.prizePopularity')} label={text.prizes.listLock}>
              {prizes.length === 0 ? (
                <p className="text-sm text-muted-foreground">{text.prizes.listEmpty}</p>
              ) : (
                <Bars
                  max={prizes[0]?.count ?? 0}
                  format={format}
                  rows={prizes.map((prize) => ({
                    key: prize.label,
                    label: `${prize.icon} ${prize.label}`,
                    value: prize.count,
                    detail: text.prizes.share(prize.percentage),
                  }))}
                />
              )}
            </ProFeatureLock>
          </div>
        </div>
        <div className="mt-6">
          <MoreLink href="/dashboard/coupons">{text.prizes.coupons}</MoreLink>
        </div>
      </Question>
    </div>
  )
}

/** The API names actions in English only: find the type back to translate them. */
const API_LABELS: Record<string, string> = {
  'Google Review': 'google_review',
  'Instagram Follow': 'instagram_follow',
  'Email Collection': 'email_collect',
  'Visit Stamp': 'visit_stamp',
  'Receipt Photo': 'receipt_photo',
  'TripAdvisor Review': 'tripadvisor_review',
  'Facebook Like': 'facebook_like',
  'TikTok Follow': 'tiktok_follow',
  'Book Appointment': 'book_appointment',
  'WhatsApp Join': 'whatsapp_join',
  'Refer a Friend': 'refer_friend',
  'Survey Feedback': 'survey_feedback',
}
const typeOfLabel = (label: string) => API_LABELS[label] ?? label

function AnalyticsSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-5">
      <div className="skeleton h-[28rem] rounded-xl" />
      <div className="skeleton h-72 rounded-xl" />
      <div className="skeleton h-80 rounded-xl" />
    </div>
  )
}
