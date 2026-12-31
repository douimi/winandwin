import { buttonVariants, cn } from '@winandwin/ui'
import type { Copy } from './copy'
import { PlanLink } from './shop-leaves'
import { H2, LEAD, WRAP } from './ui'

const ANNUAL_RATE = 0.8

/** The billing choice is two radio buttons and CSS: no script to load. */
export function PlansSection({ copy }: { copy: Copy['plans'] }) {
  return (
    <section id="plans" className="group/plans scroll-mt-16 py-20 lg:py-28">
      <div className={WRAP}>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className={H2}>{copy.title}</h2>
            <p className={LEAD}>{copy.lead}</p>
          </div>
          <fieldset className="flex w-full rounded-xl bg-secondary p-1 md:w-auto">
            <legend className="sr-only">{copy.billing}</legend>
            {[
              { id: 'monthly', label: copy.monthly },
              { id: 'annual', label: copy.annual },
            ].map((option) => (
              <label
                key={option.id}
                className="flex h-11 flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg px-5 text-[15px] font-semibold text-muted-foreground transition-colors hover:text-foreground has-[:checked]:bg-card has-[:checked]:text-foreground has-[:checked]:shadow-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary"
              >
                <input
                  type="radio"
                  name="billing"
                  id={`billing-${option.id}`}
                  defaultChecked={option.id === 'monthly'}
                  className="sr-only"
                />
                {option.label}
              </label>
            ))}
          </fieldset>
        </div>

        <div className="mt-10 grid gap-4 lg:mt-12 lg:grid-cols-3">
          {copy.items.map((plan, i) => (
            <article
              key={plan.name}
              className="flex flex-col rounded-2xl border border-border bg-card p-6 lg:p-8"
            >
              <h3 className="text-2xl">{plan.name}</h3>
              <p className="mt-1 text-muted-foreground">{plan.audience}</p>
              {plan.monthly === null ? (
                <Price amount={copy.custom} unit={copy.customNote} />
              ) : (
                <>
                  <div className="group-has-[#billing-annual:checked]/plans:hidden">
                    <Price amount={String(plan.monthly)} unit={copy.perMonth} />
                  </div>
                  <div className="hidden group-has-[#billing-annual:checked]/plans:block">
                    <Price
                      amount={String(Math.round(plan.monthly * ANNUAL_RATE))}
                      unit={copy.perMonth}
                      note={copy.billedYearly}
                    />
                  </div>
                </>
              )}
              <ul className="mt-6 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="border-t border-border py-2.5">
                    {feature}
                  </li>
                ))}
              </ul>
              <PlanLink
                plan={copy.message(plan.name)}
                className={cn(buttonVariants({
                  variant: i === 1 ? 'ink' : 'outline',
                  size: 'lg',
                  className: 'mt-6 w-full',
                }))}
              >
                {plan.cta}
              </PlanLink>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Price({ amount, unit, note }: { amount: string; unit: string; note?: string }) {
  return (
    <p className="mt-6 min-h-[72px]">
      <span className="font-display text-[44px] font-bold leading-none tracking-tight tabular-nums">{amount}</span>
      <span className="mt-1.5 block text-[15px] text-muted-foreground">
        {unit}
        {note && `, ${note}`}
      </span>
    </p>
  )
}
