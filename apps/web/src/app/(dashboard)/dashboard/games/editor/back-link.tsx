import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useApp } from '@/lib/i18n/app-lang-context'
import { EDITOR_TEXT } from './text'

export function BackLink() {
  const t = EDITOR_TEXT[useApp().lang]
  return (
    <Link
      href="/dashboard/games"
      className="-mt-2 mb-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeft className="size-4" />
      {t.back}
    </Link>
  )
}
