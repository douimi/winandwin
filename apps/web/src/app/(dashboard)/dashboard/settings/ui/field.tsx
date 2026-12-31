'use client'

import { Input, Label, cn } from '@winandwin/ui'
import type { ComponentProps, ReactNode } from 'react'

/** 44px high and 16px text on phones (no zoom on focus), compact from sm up. */
export const CONTROL = 'h-11 text-base sm:h-10 sm:text-sm'

const BOX =
  'w-full rounded-lg border border-input bg-card px-3 shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-60'

interface FieldProps {
  id: string
  label: ReactNode
  help?: ReactNode
  error?: string
  className?: string
  children: ReactNode
}

/** Label, control, then either the error or the help line. The control reads it through `describedBy(id)`. */
export function Field({ id, label, help, error, className, children }: FieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label htmlFor={id} className="block leading-snug">
        {label}
      </Label>
      {children}
      {(error || help) && (
        <p
          id={`${id}-note`}
          className={cn('text-[13px]', error ? 'font-medium text-destructive' : 'text-muted-foreground')}
        >
          {error || help}
        </p>
      )}
    </div>
  )
}

export const describedBy = (id: string, error?: string) => ({
  id,
  'aria-describedby': `${id}-note`,
  'aria-invalid': error ? true : undefined,
})

type TextFieldProps = Omit<FieldProps, 'children'> &
  Omit<ComponentProps<typeof Input>, 'id' | 'onChange' | 'className'> & {
    onChange: (value: string) => void
    inputClassName?: string
  }

export function TextField({ id, label, help, error, className, onChange, inputClassName, ...input }: TextFieldProps) {
  return (
    <Field id={id} label={label} help={help} error={error} className={className}>
      <Input
        {...input}
        {...describedBy(id, error)}
        onChange={(event) => onChange(event.target.value)}
        className={cn(CONTROL, error && 'border-destructive', inputClassName)}
      />
    </Field>
  )
}

export function SelectField({
  id,
  label,
  help,
  value,
  options,
  onChange,
}: Omit<FieldProps, 'children' | 'error'> & {
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  return (
    <Field id={id} label={label} help={help}>
      <select
        {...describedBy(id)}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(BOX, CONTROL)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  )
}

export function TextArea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea {...props} className={cn(BOX, 'block py-2 text-base sm:text-sm', className)} />
}

const HEX = /^#[0-9a-fA-F]{6}$/

/** Colour picker and its hex code, kept in step. */
export function ColorField({
  id,
  label,
  value,
  error,
  onChange,
}: { id: string; label: string; value: string; error?: string; onChange: (value: string) => void }) {
  return (
    <Field id={id} label={label} error={error}>
      <div className="flex gap-2">
        <input
          type="color"
          aria-label={label}
          value={HEX.test(value) ? value : '#000000'}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-12 shrink-0 cursor-pointer rounded-lg border border-input bg-card p-1 sm:h-10"
        />
        <Input
          {...describedBy(id, error)}
          value={value}
          maxLength={7}
          spellCheck={false}
          onChange={(event) => onChange(event.target.value)}
          className={cn(CONTROL, 'min-w-0 uppercase tabular-nums', error && 'border-destructive')}
        />
      </div>
    </Field>
  )
}
