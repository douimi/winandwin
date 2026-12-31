import { Label } from '@winandwin/ui'
import { useId } from 'react'

export function SelectField({
  label,
  help,
  value,
  options,
  labelOf,
  onChange,
}: {
  label: string
  help?: string
  value: number
  options: number[]
  labelOf: (value: number) => string
  onChange: (value: number) => void
}) {
  const id = useId()
  // A value saved elsewhere may not be a preset: show it rather than a wrong one
  const all = options.includes(value) ? options : [...options, value].sort((a, b) => a - b)
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        value={value}
        aria-describedby={help ? `${id}-help` : undefined}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-11 w-full rounded-lg border border-input bg-card px-3 text-base shadow-xs focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 sm:text-sm"
      >
        {all.map((option) => (
          <option key={option} value={option}>
            {labelOf(option)}
          </option>
        ))}
      </select>
      {help && (
        <p id={`${id}-help`} className="text-[13px] text-muted-foreground">
          {help}
        </p>
      )}
    </div>
  )
}
