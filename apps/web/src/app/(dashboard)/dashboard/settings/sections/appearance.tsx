'use client'

import { Button, Card, cn } from '@winandwin/ui'
import { Smartphone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Segmented } from '@/components/app-ui'
import type { SectionProps } from '../model'
import { ATMOSPHERE_KEYS, getAtmosphere } from '../player-preview/atmospheres'
import { customColors } from '../player-preview/look'
import { PhoneFrame } from '../player-preview/phone-frame'
import { PlayerScreen } from '../player-preview/player-screen'
import { PrizeScreen } from '../player-preview/prize-screen'
import type { PlayerLook } from '../player-preview/types'
import type { SettingsText } from '../text'
import { ColorField, Field, TextArea, TextField, describedBy } from '../ui/field'
import { ProHint } from '../ui/pro-hint'
import { SectionHead } from '../ui/section-head'
import { Switch } from '../ui/switch'

const LANGUAGES = { fr: 'Français', en: 'English', es: 'Español', ar: 'العربية' }
const CUSTOM_KEYS = ['customColor1', 'customColor2', 'customColor3'] as const

interface Props extends SectionProps {
  look: PlayerLook
  atmosphereAllowed: boolean
  descriptionAllowed: boolean
  onOpenPreview: () => void
}

export function AppearanceSection(props: Props) {
  const { draft, errors, set, text, look } = props
  const t = text.appearance

  return (
    <section>
      <SectionHead title={text.sections.appearance}>{t.intro}</SectionHead>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0 space-y-4">
          <Button type="button" variant="outline" className="h-11 w-full lg:hidden" onClick={props.onOpenPreview}>
            <Smartphone />
            {t.openPreview}
          </Button>
          <AtmosphereCard {...props} />
          <IdentityCard {...props} />
          <Card className="space-y-6 p-5 sm:p-6">
            <fieldset>
              <legend className="font-display text-lg font-bold">{t.language}</legend>
              <p className="mt-1 text-sm text-muted-foreground">{t.languageHelp}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {Object.entries(LANGUAGES).map(([key, name]) => (
                  <Choice key={key} name="language" checked={draft.language === key} onSelect={() => set('language', key)}>
                    <span lang={key}>{name}</span>
                  </Choice>
                ))}
              </div>
            </fieldset>
          </Card>
          <Card className="p-5 sm:p-6">
            <h3 className="text-lg">{t.brand}</h3>
            <p className="mt-1 max-w-[60ch] text-sm text-muted-foreground">{t.brandHelp}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <ColorField
                id="primaryColor"
                label={t.primary}
                value={draft.primaryColor}
                error={errors.primaryColor}
                onChange={(value) => set('primaryColor', value)}
              />
              <ColorField
                id="secondaryColor"
                label={t.secondary}
                value={draft.secondaryColor}
                error={errors.secondaryColor}
                onChange={(value) => set('secondaryColor', value)}
              />
            </div>
          </Card>
        </div>
        <aside className="sticky top-20 hidden lg:block">
          <LivePreview look={look} text={text} />
        </aside>
      </div>
    </section>
  )
}

export function LivePreview({ look, text }: { look: PlayerLook; text: SettingsText }) {
  const t = text.appearance
  const [screen, setScreen] = useState<'game' | 'prize'>('game')
  return (
    <div className="space-y-4 text-center">
      <PhoneFrame label={t.previewLabel}>
        {screen === 'game' ? <PlayerScreen look={look} /> : <PrizeScreen look={look} />}
      </PhoneFrame>
      <Segmented
        label={t.previewOf}
        value={screen}
        onChange={setScreen}
        options={[
          { value: 'game', label: t.screens.game },
          { value: 'prize', label: t.screens.prize },
        ]}
      />
    </div>
  )
}

function Choice({
  name,
  checked,
  disabled,
  onSelect,
  className,
  children,
}: {
  name: string
  checked: boolean
  disabled?: boolean
  onSelect: () => void
  className?: string
  children: React.ReactNode
}) {
  return (
    <label
      className={cn(
        'flex min-h-11 items-center justify-center rounded-lg border text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
        checked ? 'border-foreground bg-secondary/60 ring-1 ring-foreground' : 'border-input',
        disabled ? 'opacity-60' : 'cursor-pointer hover:border-foreground/60',
        className,
      )}
    >
      <input type="radio" name={name} checked={checked} disabled={disabled} onChange={onSelect} className="sr-only" />
      {children}
    </label>
  )
}

function AtmosphereCard({ draft, errors, set, text, atmosphereAllowed }: Props) {
  const t = text.appearance
  const custom = customColors(draft)

  return (
    <Card className="p-5 sm:p-6">
      <fieldset disabled={!atmosphereAllowed}>
        <legend className="font-display text-lg font-bold">{t.atmosphere}</legend>
        <p className="mt-1 text-sm text-muted-foreground">{t.atmosphereHelp}</p>
        {!atmosphereAllowed && (
          <div className="mt-3">
            <ProHint text={text.proOnly} link={text.seePlans} />
          </div>
        )}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ATMOSPHERE_KEYS.map((key) => {
            const theme = getAtmosphere(key, custom)
            return (
              <Choice
                key={key}
                name="atmosphere"
                checked={draft.atmosphere === key}
                disabled={!atmosphereAllowed}
                onSelect={() => set('atmosphere', key)}
                className="flex-col items-stretch p-1.5 text-center"
              >
                <span
                  aria-hidden="true"
                  className="flex h-24 items-end justify-center overflow-hidden rounded-md"
                  style={{ background: theme.bgGradient }}
                >
                  <span
                    className="-mb-10 size-24 rounded-full border-4"
                    style={{ background: conic(theme.wheelColors), borderColor: theme.wheelBorder }}
                  />
                </span>
                <span className="py-2">{t.atmospheres[key]}</span>
              </Choice>
            )
          })}
        </div>
        {draft.atmosphere === 'custom' && atmosphereAllowed && (
          <div className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-3">
            {CUSTOM_KEYS.map((key, i) => (
              <ColorField
                key={key}
                id={key}
                label={t.customColors[i] ?? ''}
                value={draft[key]}
                error={errors[key]}
                onChange={(value) => set(key, value)}
              />
            ))}
          </div>
        )}
      </fieldset>
    </Card>
  )
}

/** The atmosphere's wheel, small. */
function conic(colors: string[]): string {
  const step = 360 / colors.length
  return `conic-gradient(${colors.map((color, i) => `${color} ${i * step}deg ${(i + 1) * step}deg`).join(', ')})`
}

function IdentityCard({ draft, errors, set, text, descriptionAllowed }: Props) {
  const t = text.appearance
  const logoBroken = useBrokenImage(draft.logoUrl)

  return (
    <Card className="space-y-6 p-5 sm:p-6">
      <h3 className="text-lg">{t.identity}</h3>
      <TextField
        id="logoUrl"
        type="url"
        label={t.logo}
        help={t.logoHelp}
        error={errors.logoUrl ?? (logoBroken ? t.logoBroken : undefined)}
        value={draft.logoUrl}
        placeholder="https://"
        onChange={(value) => set('logoUrl', value.trim())}
      />
      <div className="divide-y divide-border border-y border-border">
        <ToggleRow
          label={t.showLogo}
          help={t.showLogoHelp}
          checked={draft.showLogo}
          onChange={(value) => set('showLogo', value)}
        />
        <ToggleRow label={t.showName} checked={draft.showName} onChange={(value) => set('showName', value)} />
      </div>
      <div>
        <Field
          id="description"
          label={t.descriptionLabel}
          help={
            <span className="flex justify-between gap-4">
              {t.descriptionHelp}
              <span className="shrink-0 tabular-nums">{draft.description.length}/500</span>
            </span>
          }
        >
          <TextArea
            {...describedBy('description')}
            rows={2}
            maxLength={500}
            disabled={!descriptionAllowed}
            value={draft.description}
            onChange={(event) => set('description', event.target.value)}
          />
        </Field>
        {!descriptionAllowed && (
          <div className="mt-2">
            <ProHint text={text.proOnly} link={text.seePlans} />
          </div>
        )}
      </div>
      <TextField
        id="backgroundUrl"
        type="url"
        label={t.background}
        help={t.backgroundHelp}
        error={errors.backgroundUrl}
        value={draft.backgroundUrl}
        placeholder="https://"
        onChange={(value) => set('backgroundUrl', value.trim())}
      />
    </Card>
  )
}

function ToggleRow({
  label,
  help,
  checked,
  onChange,
}: { label: string; help?: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {help && <p className="text-[13px] text-muted-foreground">{help}</p>}
      </div>
      <Switch label={label} checked={checked} onChange={onChange} />
    </div>
  )
}

/** True once the browser has tried this image and failed. */
function useBrokenImage(url: string): boolean {
  const [brokenUrl, setBrokenUrl] = useState('')
  useEffect(() => {
    if (!/^https?:\/\/.+/.test(url)) return
    const image = new Image()
    const timer = setTimeout(() => {
      image.onerror = () => setBrokenUrl(url)
      image.src = url
    }, 500)
    return () => {
      clearTimeout(timer)
      image.onerror = null
    }
  }, [url])
  return url !== '' && url === brokenUrl
}
