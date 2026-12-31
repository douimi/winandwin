'use client'

import { Button } from '@winandwin/ui'
import { Lock } from 'lucide-react'
import type { ReactNode } from 'react'
import { useApp } from '@/lib/i18n/app-lang-context'

const TEXT = {
  fr: { included: 'Disponible avec le plan Pro', link: 'Voir les plans' },
  en: { included: 'Available on the Pro plan', link: 'See plans' },
}

/**
 * Stands in for a feature the current plan does not include: says what it is
 * and where to get it. The content itself is not rendered.
 *
 *   <ProFeatureLock locked={!hasFeature(tier, 'analytics.funnel')} label="...">
 */
export function ProFeatureLock({
  locked,
  label,
  children,
}: { locked: boolean; label?: string; children: ReactNode }) {
  const { lang } = useApp()
  if (!locked) return <>{children}</>
  const t = TEXT[lang]

  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-input p-5 sm:flex-row sm:items-center">
      <Lock aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        {label && <p className="font-semibold">{label}</p>}
        <p className="text-sm text-muted-foreground">{t.included}</p>
      </div>
      <Button asChild variant="outline" className="h-11 sm:h-10">
        <a href="/dashboard/upgrade">{t.link}</a>
      </Button>
    </div>
  )
}
