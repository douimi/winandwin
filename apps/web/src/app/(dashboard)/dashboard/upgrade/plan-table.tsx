'use client'

import { Button, cn } from '@winandwin/ui'
import { Check, Minus } from 'lucide-react'
import { Fragment, useState } from 'react'
import { Pill, Segmented } from '@/components/app-ui'
import type { Lang } from '@/lib/i18n/app-text'
import { PLAN_ROWS, PRICES, TIERS, type Cell, type Tier } from './plans'
import type { UpgradeText } from './text'

interface Props {
  current: Tier
  text: UpgradeText
  lang: Lang
  onRequest: (tier: Tier) => void
}

/** The next plan up carries the main action; nobody is pushed further than that. */
const nextTier = (current: Tier): Tier | undefined => TIERS[TIERS.indexOf(current) + 1]

export function PlanComparison(props: Props) {
  return (
    <>
      <div className="hidden lg:block">
        <PlanTable {...props} />
      </div>
      <div className="lg:hidden">
        <PlanPicker {...props} />
      </div>
    </>
  )
}

function PlanTable({ current, text, lang, onRequest }: Props) {
  return (
    <div className="rounded-xl border border-border bg-card">
      <table className="w-full table-fixed text-left">
        <colgroup>
          <col className="w-[26%]" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className="p-5 align-bottom text-sm font-medium text-muted-foreground">
              {text.feature}
            </th>
            {TIERS.map((tier) => (
              <th
                key={tier}
                scope="col"
                className={cn('px-4 pb-5 pt-6 align-top font-normal', tier === current && 'bg-secondary/70')}
              >
                <PlanHead tier={tier} current={current} text={text} onRequest={onRequest} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PLAN_ROWS[lang].map((group) => (
            <Fragment key={group.title}>
              <tr>
                <th scope="colgroup" className="px-5 pb-2 pt-6 font-display text-base font-bold">
                  {group.title}
                </th>
                {TIERS.map((tier) => (
                  <td key={tier} className={cn(tier === current && 'bg-secondary/70')} />
                ))}
              </tr>
              {group.rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="border-t border-border py-3 pl-5 pr-3 text-[15px] font-normal">
                    {row.label}
                  </th>
                  {TIERS.map((tier) => (
                    <td
                      key={tier}
                      className={cn('border-t border-border px-4 py-3 text-[15px]', tier === current && 'bg-secondary/70')}
                    >
                      <Value cell={row.cells[tier]} text={text} />
                    </td>
                  ))}
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** On small screens: one plan at a time, starting with the one worth looking at. */
function PlanPicker({ current, text, lang, onRequest }: Props) {
  const [shown, setShown] = useState<Tier>(nextTier(current) ?? current)
  return (
    <div>
      <Segmented
        label={text.pickPlan}
        value={shown}
        onChange={setShown}
        options={TIERS.map((tier) => ({ value: tier, label: text.names[tier] }))}
      />
      <div className="mt-4 rounded-xl border border-border bg-card p-5">
        <PlanHead tier={shown} current={current} text={text} onRequest={onRequest} />
        {PLAN_ROWS[lang].map((group) => (
          <section key={group.title}>
            <h3 className="mb-1 mt-7 text-base">{group.title}</h3>
            <dl>
              {group.rows.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-4 border-t border-border py-3 text-[15px]">
                  <dt>{row.label}</dt>
                  <dd className="shrink-0 text-right">
                    <Value cell={row.cells[shown]} text={text} />
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  )
}

function PlanHead({ tier, current, text, onRequest }: Omit<Props, 'lang'> & { tier: Tier }) {
  const price = PRICES[tier]
  const isNext = tier === nextTier(current)
  return (
    <div className="flex h-full flex-col">
      <p className="font-display text-xl font-bold">{text.names[tier]}</p>
      <p className="mt-1 flex items-baseline gap-1.5">
        <span className="font-display text-3xl font-bold tracking-tight">
          {price === null ? text.custom : `${price} MAD`}
        </span>
        {price !== null && price > 0 && <span className="text-sm text-muted-foreground">{text.perMonth}</span>}
      </p>
      <p className="mt-1 text-sm text-muted-foreground lg:min-h-[3.75rem]">{text.who[tier]}</p>
      <div className="mt-4 flex min-h-11 items-center">
        {tier === current ? (
          <Pill tone="success">{text.isCurrent}</Pill>
        ) : (
          // Leaving a paid plan for the free one is not a request the team handles here
          tier !== 'free' && (
            <Button
              type="button"
              variant={isNext ? 'default' : 'outline'}
              className="h-11 w-full whitespace-normal px-3 leading-tight"
              onClick={() => onRequest(tier)}
            >
              {text.request(text.names[tier])}
            </Button>
          )
        )}
      </div>
    </div>
  )
}

function Value({ cell, text }: { cell: Cell; text: UpgradeText }) {
  if (typeof cell === 'string') return <span className="font-semibold">{cell}</span>
  return cell ? (
    <Check role="img" aria-label={text.yes} className="inline size-5 text-success" strokeWidth={2.5} />
  ) : (
    <Minus role="img" aria-label={text.no} className="inline size-5 text-input" />
  )
}
