import type { Copy } from './copy'
import { CouponList, ShopName } from './shop-leaves'
import type { Lang } from './text'
import { H2, WRAP } from './ui'

const WEEK = [4, 6, 5, 8, 11, 12, 6]
const PEAK = Math.max(...WEEK)

export function DashboardSection({ lang, copy }: { lang: Lang; copy: Copy['dashboard'] }) {
  return (
    <section id="features" className="scroll-mt-16 bg-foreground py-20 text-background lg:py-28">
      <div className={WRAP}>
        <h2 className={H2}>{copy.title}</h2>
        <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-background/80">{copy.lead}</p>

        <div
          role="group"
          aria-label={copy.frame}
          className="mt-10 overflow-hidden rounded-2xl bg-background text-foreground lg:mt-12"
        >
          <p className="border-b border-border bg-card px-5 py-4 font-display text-lg font-bold lg:px-8">
            <ShopName lang={lang} />
          </p>
          <div className="grid gap-4 p-4 lg:grid-cols-[1fr_400px] lg:p-8">
            <div className="flex flex-col gap-4">
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
                {copy.kpis.map((kpi) => (
                  <div key={kpi.label} className="bg-card px-4 py-4">
                    <dt className="text-sm text-muted-foreground">{kpi.label}</dt>
                    <dd className="mt-1 font-display text-3xl font-bold tabular-nums">{kpi.value}</dd>
                  </div>
                ))}
              </dl>
              <WeekChart title={copy.week} days={copy.days} />
            </div>
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <h3 className="border-b border-border px-4 py-3.5 text-base">{copy.coupons}</h3>
              <CouponList
                lang={lang}
                copy={{ active: copy.active, redeemed: copy.redeemed, justNow: copy.justNow }}
              />
            </div>
          </div>
        </div>

        <dl className="mt-12 grid gap-x-10 sm:grid-cols-2 lg:mt-14">
          {copy.facts.map((fact) => (
            <div key={fact.title} className="border-t border-background/20 py-5 sm:grid sm:grid-cols-[150px_1fr] sm:gap-4 md:block lg:grid">
              <dt className="font-display text-lg font-bold">{fact.title}</dt>
              <dd className="mt-1 leading-relaxed text-background/80 sm:mt-0 md:mt-1 lg:mt-0">{fact.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

function WeekChart({ title, days }: { title: string; days: string[] }) {
  return (
    <figure className="flex flex-1 flex-col rounded-xl border border-border bg-card p-4">
      <figcaption className="font-display text-base font-bold">{title}</figcaption>
      <div className="mt-4 grid h-[190px] shrink-0 lg:h-auto lg:min-h-[190px] lg:flex-1 grid-cols-7 gap-2 sm:gap-4">
        {days.map((day, i) => (
          <div key={day} className="flex flex-col items-center justify-end gap-1.5 text-xs">
            <span className="font-semibold tabular-nums">{WEEK[i]}</span>
            <span
              className="w-full max-w-14 rounded-t-md bg-azure"
              style={{ height: `${(WEEK[i]! / PEAK) * 70}%` }}
            />
            <span className="text-muted-foreground">{day}</span>
          </div>
        ))}
      </div>
    </figure>
  )
}
