'use client'

import { cn, Input, Label } from '@winandwin/ui'
import {
  Building2,
  Coffee,
  Dumbbell,
  Eye,
  EyeOff,
  Hotel,
  type LucideIcon,
  Martini,
  Scissors,
  ShoppingBag,
  Theater,
  Utensils,
} from 'lucide-react'
import { type InputHTMLAttributes, type ReactNode, useId, useState } from 'react'
import { useApp } from '@/lib/i18n/app-lang-context'
import type { AppText } from '@/lib/i18n/app-text'
import { AUTH_TEXT } from './text'

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string
  help?: string
  onValue: (value: string) => void
  /** Control placed inside the field, on the right */
  end?: ReactNode
}

export function Field({ label, help, onValue, end, className, ...input }: FieldProps) {
  const id = useId()
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          aria-describedby={help ? `${id}-help` : undefined}
          onChange={(e) => onValue(e.target.value)}
          className={cn('h-12 text-base', end && 'pr-12', className)}
          {...input}
        />
        {end && <div className="absolute inset-y-0 right-0 flex items-center">{end}</div>}
      </div>
      {help && (
        <p id={`${id}-help`} className="text-[13px] text-muted-foreground">
          {help}
        </p>
      )}
    </div>
  )
}

export function PasswordField(props: Omit<FieldProps, 'label' | 'end' | 'type'>) {
  const t = AUTH_TEXT[useApp().lang]
  const [visible, setVisible] = useState(false)
  return (
    <Field
      {...props}
      label={t.password}
      type={visible ? 'text' : 'password'}
      end={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? t.hidePassword : t.showPassword}
          className="flex size-12 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground"
        >
          {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
        </button>
      }
    />
  )
}

const CATEGORIES: { value: string; labelKey: keyof AppText; Icon: LucideIcon }[] = [
  { value: 'restaurant', labelKey: 'catRestaurant', Icon: Utensils },
  { value: 'cafe', labelKey: 'catCafe', Icon: Coffee },
  { value: 'bar', labelKey: 'catBar', Icon: Martini },
  { value: 'retail', labelKey: 'catRetail', Icon: ShoppingBag },
  { value: 'salon', labelKey: 'catSalon', Icon: Scissors },
  { value: 'gym', labelKey: 'catGym', Icon: Dumbbell },
  { value: 'entertainment', labelKey: 'catEntertainment', Icon: Theater },
  { value: 'hotel', labelKey: 'catHotel', Icon: Hotel },
  { value: 'other', labelKey: 'catOther', Icon: Building2 },
]

export function CategoryPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { lang, txt } = useApp()
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{AUTH_TEXT[lang].category}</legend>
      <div className="grid grid-cols-3 gap-2">
        {CATEGORIES.map(({ value: category, labelKey, Icon }) => (
          <label
            key={category}
            className={cn(
              'flex min-h-[68px] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 px-1 py-2 text-center text-[13px] font-medium leading-tight transition-colors',
              'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
              category === value
                ? 'border-foreground'
                : 'border-border text-muted-foreground hover:border-input hover:text-foreground',
            )}
          >
            <input
              type="radio"
              name="category"
              value={category}
              checked={category === value}
              onChange={() => onChange(category)}
              className="sr-only"
            />
            <Icon aria-hidden="true" className="size-5" />
            {txt[labelKey]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
