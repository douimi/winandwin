import { cn, Input, Label } from '@winandwin/ui'
import Link from 'next/link'
import { GameTile } from '@/components/app-ui'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantTier } from '@/lib/merchant-context'
import { hasFeature } from '@/lib/tier-features'
import { EDITOR_TEXT } from './text'

export const GAME_TYPES = ['wheel', 'slots', 'mystery_box'] as const
export type GameType = (typeof GAME_TYPES)[number]

export function GameTypePicker({ value, onChange }: { value: GameType; onChange: (type: GameType) => void }) {
  const t = EDITOR_TEXT[useApp().lang]
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{t.typeLabel}</legend>
      <div className="grid gap-2 sm:grid-cols-3 sm:gap-3">
        {GAME_TYPES.map((type) => (
          <label
            key={type}
            className={cn(
              'flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 transition-colors sm:flex-col sm:items-start sm:p-4',
              'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
              value === type ? 'border-foreground' : 'border-border hover:border-input',
            )}
          >
            <input
              type="radio"
              name="game-type"
              value={type}
              checked={value === type}
              onChange={() => onChange(type)}
              className="sr-only"
            />
            <GameTile type={type} className="size-12" />
            <span>
              <span className="block font-semibold">{t.types[type].name}</span>
              <span className="block text-sm text-muted-foreground">{t.types[type].hint}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function GameTextFields({
  name,
  description,
  onName,
  onDescription,
  nameMissing,
  shopDescription,
}: {
  name: string
  description: string
  onName: (value: string) => void
  onDescription: (value: string) => void
  nameMissing: boolean
  /** The customer page prefers it to the game's own line */
  shopDescription?: string
}) {
  const t = EDITOR_TEXT[useApp().lang]
  const canDescribe = hasFeature(useMerchantTier(), 'game.description')
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="game-name">{t.name}</Label>
        <Input
          id="game-name"
          value={name}
          maxLength={100}
          placeholder={t.namePlaceholder}
          aria-invalid={nameMissing}
          aria-describedby="game-name-help"
          onChange={(e) => onName(e.target.value)}
          className="h-11 text-base sm:text-sm"
        />
        <p id="game-name-help" className={cn('text-[13px]', nameMissing ? 'text-destructive' : 'text-muted-foreground')}>
          {nameMissing ? t.problemGameName : t.nameHelp}
        </p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="game-description">{t.description}</Label>
        <textarea
          id="game-description"
          value={description}
          rows={2}
          maxLength={500}
          disabled={!canDescribe}
          placeholder={t.descriptionPlaceholder}
          onChange={(e) => onDescription(e.target.value)}
          className="block w-full rounded-lg border border-input bg-card px-3 py-2.5 text-base shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:bg-secondary sm:text-sm"
        />
        {canDescribe && shopDescription && (
          <p className="text-[13px] text-muted-foreground">
            {t.descriptionReplaced(shopDescription)}{' '}
            <Link href="/dashboard/settings" className="font-semibold text-foreground underline underline-offset-4">
              {t.openSettings}
            </Link>
          </p>
        )}
        {!canDescribe && (
          <p className="text-[13px] text-muted-foreground">
            {t.descriptionLocked}{' '}
            <Link href="/dashboard/upgrade" className="font-semibold text-primary underline-offset-4 hover:underline">
              {t.seePlans}
            </Link>
          </p>
        )}
      </div>
    </>
  )
}

export function WinRateField({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const t = EDITOR_TEXT[useApp().lang]
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor="win-rate">{t.winRate}</Label>
        <output htmlFor="win-rate" className="shrink-0 font-display text-2xl font-bold tabular-nums">
          {t.winRateValue(value)}
        </output>
      </div>
      <input
        id="win-rate"
        type="range"
        min={1}
        max={100}
        value={value}
        aria-valuetext={t.winRateValue(value)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 h-11 w-full accent-primary"
      />
      <p className="text-[13px] text-muted-foreground">{t.winRateHelp}</p>
    </div>
  )
}
