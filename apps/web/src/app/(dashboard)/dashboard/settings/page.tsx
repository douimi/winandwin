'use client'

import { Button } from '@winandwin/ui'
import { useCallback, useEffect, useState } from 'react'
import { EmptyState, PageHeader } from '@/components/app-ui'
import { fetchMerchant, updateMerchant } from '@/lib/api'
import { useApp } from '@/lib/i18n/app-lang-context'
import { useMerchantId, useMerchantTier } from '@/lib/merchant-context'
import { hasFeature } from '@/lib/tier-features'
import { LeaveGuard } from './leave-guard'
import {
  changedFields,
  sectionOf,
  toDraft,
  toPayload,
  validate,
  type Draft,
  type DraftErrors,
  type SectionKey,
  type SetField,
} from './model'
import { buildLook } from './player-preview/look'
import { useMainGame } from './player-preview/use-main-game'
import { QRSection } from './qr-section'
import { SaveBar, type SaveState } from './save-bar'
import { SectionNav, openSection, useSection } from './section-nav'
import { AccountSection } from './sections/account'
import { AppearanceSection, LivePreview } from './sections/appearance'
import { BusinessSection } from './sections/business'
import { DEFAULT_PIN, PinSection } from './sections/pin'
import { RulesSection } from './sections/rules'
import { SETTINGS_TEXT, type SettingsText } from './text'
import { Modal } from './ui/modal'

interface Loaded {
  slug: string
  saved: Draft
}

export default function SettingsPage() {
  const { lang } = useApp()
  const text = SETTINGS_TEXT[lang]
  const merchantId = useMerchantId()
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    if (!merchantId) return
    setFailed(false)
    try {
      const merchant = await fetchMerchant(merchantId)
      setLoaded({ slug: merchant.slug, saved: toDraft(merchant) })
    } catch {
      setFailed(true)
    }
  }, [merchantId])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title={text.title} description={text.description} />
      {!merchantId ? (
        <EmptyState title={text.noMerchant} />
      ) : failed ? (
        <EmptyState title={text.loadError} action={<Button onClick={load}>{text.retry}</Button>} />
      ) : loaded ? (
        <SettingsForm {...loaded} merchantId={merchantId} text={text} onSaved={(saved) => setLoaded({ ...loaded, saved })} />
      ) : (
        <SettingsSkeleton />
      )}
    </div>
  )
}

function SettingsForm({
  slug,
  saved,
  merchantId,
  text,
  onSaved,
}: Loaded & { merchantId: string; text: SettingsText; onSaved: (saved: Draft) => void }) {
  const { lang } = useApp()
  const tier = useMerchantTier()
  const section = useSection()
  const game = useMainGame(merchantId)
  const [draft, setDraft] = useState(saved)
  const [submitted, setSubmitted] = useState(false)
  const [state, setState] = useState<SaveState>('idle')
  const [previewOpen, setPreviewOpen] = useState(false)

  const changed = changedFields(saved, draft)
  const errors: DraftErrors = submitted ? validate(draft, changed, text) : {}

  const set: SetField = (key, value) => {
    setDraft((current) => ({ ...current, [key]: value }))
    setState('idle')
  }

  useEffect(() => {
    if (state !== 'saved') return
    const timer = setTimeout(() => setState('idle'), 2500)
    return () => clearTimeout(timer)
  }, [state])

  async function save(): Promise<boolean> {
    const [firstError] = Object.keys(validate(draft, changed, text)) as (keyof Draft)[]
    if (firstError) {
      setSubmitted(true)
      openSection(sectionOf(firstError))
      setTimeout(() => document.getElementById(firstError)?.focus(), 50)
      return false
    }
    setState('saving')
    try {
      await updateMerchant(merchantId, toPayload(draft, changed))
      onSaved(draft)
      setSubmitted(false)
      setState('saved')
      return true
    } catch {
      setState('error')
      return false
    }
  }

  function discard() {
    setDraft(saved)
    setSubmitted(false)
    setState('idle')
  }

  const marks: Partial<Record<SectionKey, string>> = saved.validationPin === DEFAULT_PIN ? { pin: text.toChange } : {}
  for (const key of changed) marks[sectionOf(key)] = text.unsaved

  const shared = { draft, errors, set, text }
  const look = buildLook(draft, game)
  const openPreview = () => setPreviewOpen(true)

  return (
    <div className="grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8">
      <SectionNav current={section} text={text} marks={marks} />
      <div className="min-w-0 pb-28">
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            if (changed.length > 0) save()
          }}
        >
          {section === 'business' && <BusinessSection {...shared} slug={slug} />}
          {section === 'appearance' && (
            <AppearanceSection
              {...shared}
              look={look}
              atmosphereAllowed={hasFeature(tier, 'branding.customAtmosphere')}
              descriptionAllowed={hasFeature(tier, 'game.description')}
              onOpenPreview={openPreview}
            />
          )}
          {section === 'rules' && (
            <RulesSection
              {...shared}
              merchantId={merchantId}
              lang={lang}
              replayAllowed={hasFeature(tier, 'game.ctaReplay')}
            />
          )}
          {section === 'pin' && <PinSection {...shared} savedPin={saved.validationPin} />}
          {/* Lets Enter save from any field */}
          <button type="submit" className="sr-only" tabIndex={-1} aria-hidden="true">
            {text.save}
          </button>
        </form>
        {section === 'qr' && slug && <QRSection merchantSlug={slug} />}
        {section === 'account' && <AccountSection text={text} />}
      </div>
      <SaveBar
        text={text}
        count={changed.length}
        state={state}
        hasErrors={Object.keys(errors).length > 0}
        onSave={save}
        onDiscard={discard}
        onPreview={section === 'appearance' ? openPreview : undefined}
      />
      <LeaveGuard dirty={changed.length > 0} text={text} onSave={save} />
      {previewOpen && (
        <Modal title={text.appearance.preview} closeLabel={text.close} onClose={() => setPreviewOpen(false)}>
          <LivePreview look={look} text={text} />
        </Modal>
      )}
    </div>
  )
}

function SettingsSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8">
      <div className="flex gap-2 overflow-hidden lg:flex-col">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="skeleton h-11 w-32 shrink-0 lg:w-full" />
        ))}
      </div>
      <div className="space-y-5">
        <div className="skeleton h-8 w-48" />
        <div className="skeleton h-96 rounded-xl" />
      </div>
    </div>
  )
}
