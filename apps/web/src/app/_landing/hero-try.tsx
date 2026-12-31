'use client'

import type { Copy } from './copy'
import { updateShop, useShop } from './shop-store'
import type { Lang } from './text'
import { TRADES, TRADE_COPY } from './trades'

/** Name and trade of the shop: the phone, the QR code and the rest of the page follow. */
export function HeroTry({ lang, copy }: { lang: Lang; copy: Copy['hero'] }) {
  const { name, trade } = useShop()

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        document.activeElement instanceof HTMLElement && document.activeElement.blur()
        document.getElementById('jouer')?.scrollIntoView({ block: 'center' })
      }}
    >
      <label htmlFor="shop" className="text-[15px] font-semibold">
        {copy.tryLabel}
      </label>
      <div className="mt-2 flex h-14 items-center rounded-xl border-2 border-foreground bg-card pl-4 pr-1.5 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
        <input
          id="shop"
          value={name}
          onChange={(event) => updateShop({ name: event.target.value })}
          maxLength={28}
          autoComplete="organization"
          enterKeyHint="go"
          placeholder={copy.tryPlaceholder}
          className="h-full min-w-0 flex-1 bg-transparent font-display text-xl font-bold outline-none placeholder:font-medium placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          className="h-11 shrink-0 rounded-lg bg-foreground px-4 text-sm font-semibold text-background transition-colors hover:bg-foreground/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground lg:hidden"
        >
          {copy.tryButton}
        </button>
      </div>
      <fieldset className="mt-3">
        <legend className="sr-only">{copy.tradeLabel}</legend>
        <div className="flex gap-1.5 sm:gap-2">
          {TRADES.map((key) => (
            <label
              key={key}
              className="flex h-11 cursor-pointer items-center rounded-lg border border-input bg-card px-2.5 text-sm font-semibold transition-colors hover:border-foreground has-[:checked]:border-foreground has-[:checked]:bg-foreground has-[:checked]:text-background has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary sm:px-4"
            >
              <input
                type="radio"
                name="trade"
                className="sr-only"
                checked={trade === key}
                onChange={() => updateShop({ trade: key })}
              />
              {TRADE_COPY[lang][key].label}
            </label>
          ))}
        </div>
      </fieldset>
    </form>
  )
}
