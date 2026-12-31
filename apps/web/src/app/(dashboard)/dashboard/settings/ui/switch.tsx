'use client'

import { cn } from '@winandwin/ui'

/** On/off control. The visible track sits inside a 44px target. */
export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: { checked: boolean; onChange: (checked: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="group inline-flex size-11 shrink-0 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
    >
      <span
        className={cn(
          'flex h-6 w-10 items-center rounded-full p-0.5 transition-colors duration-150',
          checked ? 'bg-success' : 'bg-muted-foreground/60 group-hover:bg-muted-foreground',
        )}
      >
        <span
          className={cn(
            'size-5 rounded-full bg-card shadow-sm transition-transform duration-150 ease-out',
            checked && 'translate-x-4',
          )}
        />
      </span>
    </button>
  )
}
