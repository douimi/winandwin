import { useT } from '../lib/i18n'

export const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

interface FieldProps {
  value: string
  error?: string
  hint?: string
  onInput: (value: string) => void
}

export function EmailField({ value, error, hint, onInput }: FieldProps) {
  const t = useT().player
  return (
    <div class="field">
      <label for="email">{t.email}</label>
      <input
        id="email"
        name="email"
        type="email"
        inputMode="email"
        autocomplete="email"
        autocapitalize="none"
        spellcheck={false}
        enterkeyhint="send"
        dir="ltr"
        value={value}
        onInput={(e) => onInput(e.currentTarget.value)}
        aria-invalid={!!error}
        aria-describedby="email-note"
      />
      <p id="email-note" class={error ? 'field-error' : 'field-hint'} role={error ? 'alert' : undefined}>
        {error || hint}
      </p>
    </div>
  )
}
