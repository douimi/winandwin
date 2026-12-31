'use client'

import dynamic from 'next/dynamic'
import { useEffect, useMemo, useState } from 'react'
import { starterPrizes } from '@/app/(dashboard)/dashboard/games/editor/starter-prizes'
import { DEFAULT_LOOK } from '@/app/(dashboard)/dashboard/games/preview/look'
import { useApp } from '@/lib/i18n/app-lang-context'
import { AUTH_TEXT } from './text'

const PhonePreview = dynamic(
  () => import('@/app/(dashboard)/dashboard/games/preview/phone-preview').then((m) => m.PhonePreview),
  { ssr: false, loading: () => <div className="h-[580px] w-[300px] rounded-[2.25rem] bg-foreground" /> },
)

/** The visitor's own game, built from what they type in the form. */
export function GameAside({ businessName, category }: { businessName: string; category: string }) {
  const { lang } = useApp()
  const t = AUTH_TEXT[lang]
  const prizes = useMemo(() => starterPrizes(category, lang), [category, lang])

  // Hidden on phones: don't download the game there
  const [wide, setWide] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(min-width: 64rem)')
    const update = () => setWide(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return (
    <div className="flex size-full flex-col items-center justify-center gap-7 bg-azure-soft px-8">
      <div className="max-w-md text-center [@media(max-height:760px)]:hidden">
        <h2 className="text-3xl leading-tight">{t.previewTitle}</h2>
        <p className="mt-2 text-base">{t.previewBody}</p>
      </div>
      <div className="w-[300px]">
        {wide && (
          <PhonePreview
            type="wheel"
            shopName={businessName.trim() || t.previewShop}
            gameName=""
            prizes={prizes}
            globalWinRate={60}
            look={DEFAULT_LOOK}
          />
        )}
      </div>
    </div>
  )
}
