import { cn } from '@winandwin/ui'
import { Box, Cherry, FerrisWheel, Gamepad2, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

/** Building blocks shared by the dashboard and the admin. */

/** Page title row: what this page is for, and its single main action. */
export function PageHeader({
  title,
  description,
  actions,
}: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-3xl leading-tight">{title}</h1>
        {description && (
          <p className="mt-1 max-w-[60ch] text-[15px] text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  )
}

/** Each game type owns one logo block: same colour and icon everywhere. */
export const GAME_BLOCKS: Record<string, { Icon: LucideIcon; block: string; soft: string }> = {
  wheel: { Icon: FerrisWheel, block: 'bg-azure text-white', soft: 'bg-azure-soft text-azure-ink' },
  slots: { Icon: Cherry, block: 'bg-amber text-foreground', soft: 'bg-amber-soft text-amber-ink' },
  mystery_box: { Icon: Box, block: 'bg-coral text-foreground', soft: 'bg-coral-soft text-coral-ink' },
}
const UNKNOWN_BLOCK = { Icon: Gamepad2, block: 'bg-muted text-foreground', soft: 'bg-muted text-foreground' }

export function GameTile({ type, className }: { type: string; className?: string }) {
  const { Icon, block } = GAME_BLOCKS[type] ?? UNKNOWN_BLOCK
  return (
    <span
      aria-hidden="true"
      className={cn('inline-flex size-11 shrink-0 items-center justify-center rounded-lg', block, className)}
    >
      <Icon className="size-1/2" strokeWidth={2} />
    </span>
  )
}

const TONES = {
  neutral: 'bg-secondary text-secondary-foreground',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-destructive-soft text-destructive',
  brand: 'bg-accent text-accent-foreground',
}

/** Status label. The text carries the meaning; colour only supports it. */
export function Pill({
  tone = 'neutral',
  children,
}: { tone?: keyof typeof TONES; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold',
        TONES[tone],
      )}
    >
      {children}
    </span>
  )
}

/** Nothing here yet: say why, and offer the next step. */
export function EmptyState({
  title,
  children,
  action,
}: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-input px-6 py-14 text-center">
      <div aria-hidden="true" className="mb-5 grid grid-cols-2 gap-1">
        <span className="size-5 rounded-[4px] bg-coral" />
        <span className="size-5 rounded-[4px] bg-azure" />
        <span className="size-5 rounded-[4px] bg-amber" />
        <span className="size-5 rounded-[4px] bg-raspberry" />
      </div>
      <h2 className="text-xl">{title}</h2>
      {children && <div className="mt-1 max-w-[48ch] text-[15px] text-muted-foreground">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/** Segmented choice (filters, periods). */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full overflow-x-auto rounded-lg bg-secondary p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            'h-9 whitespace-nowrap rounded-md px-3 text-sm font-semibold transition-colors',
            option.value === value ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
