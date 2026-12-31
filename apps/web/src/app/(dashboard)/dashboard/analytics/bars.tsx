import type { ReactNode } from 'react'

export interface BarRow {
  key: string
  label: ReactNode
  value: number
  /** Shown on hover, read by screen readers */
  detail?: string
}

/** Horizontal bars on one shared scale: lengths compare, the figure is printed. */
export function Bars({ rows, max, format }: { rows: BarRow[]; max: number; format: (n: number) => string }) {
  return (
    <ul className="space-y-4">
      {rows.map((row) => (
        <li key={row.key} className="group">
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="min-w-0 font-medium">{row.label}</span>
            <span className="flex shrink-0 items-baseline gap-2">
              {row.detail && (
                <span className="text-xs text-muted-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                  {row.detail}
                </span>
              )}
              <span className="text-base font-bold tabular-nums">{format(row.value)}</span>
            </span>
          </div>
          <div aria-hidden="true" className="mt-1.5 h-3 rounded-r-[4px] bg-secondary">
            <div
              className="h-full rounded-r-[4px] bg-azure transition-opacity group-hover:opacity-80"
              style={{ width: `${max > 0 ? (row.value / max) * 100 : 0}%`, minWidth: row.value > 0 ? 3 : 0 }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
