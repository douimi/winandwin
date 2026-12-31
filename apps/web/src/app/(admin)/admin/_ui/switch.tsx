import { cn } from '@winandwin/ui'

export function Switch({
  checked,
  label,
  disabled,
  onChange,
}: { checked: boolean; label: string; disabled?: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
    >
      <span
        className={cn(
          'flex h-6 w-10 items-center rounded-full p-0.5 transition-colors duration-200',
          checked ? 'bg-success' : 'bg-input',
        )}
      >
        <span
          className={cn(
            'size-5 rounded-full bg-white shadow-sm transition-transform duration-200',
            checked && 'translate-x-4',
          )}
        />
      </span>
    </button>
  )
}
