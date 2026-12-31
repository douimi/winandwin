import type { ReactNode } from 'react'
import { Logo } from '@/components/logo'
import { BoxArt } from './games/box-art'

const LINK =
  'inline-flex h-12 items-center rounded-lg px-6 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export const messageLink = {
  primary: `${LINK} bg-primary text-primary-foreground hover:bg-primary-hover`,
  quiet: `${LINK} border border-input bg-card text-foreground hover:border-foreground/40 hover:bg-secondary`,
}

/** Page for the moments with nothing to show: not found and errors. Both languages, since we cannot know which one was wanted. */
export function MessagePage({ title, titleEn, children }: { title: string; titleEn: string; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-[1240px] flex-col px-5 sm:px-8">
      <a href="/" className="flex h-16 w-fit items-center">
        <Logo className="h-11" />
      </a>
      <main className="grid flex-1 content-center gap-12 pb-24 pt-10 lg:grid-cols-[1fr_420px] lg:items-center">
        <div className="max-w-[560px] text-lg leading-relaxed text-muted-foreground">
          <h1 className="text-4xl leading-[1.08] text-foreground sm:text-[56px]">{title}</h1>
          <p lang="en" className="mb-4 mt-3 font-display text-xl font-bold text-foreground">
            {titleEn}
          </p>
          {children}
        </div>
        <div className="order-first flex justify-center rounded-2xl bg-amber p-10 lg:order-none lg:p-20">
          <div className="w-32 lg:w-full">
            <BoxArt />
          </div>
        </div>
      </main>
    </div>
  )
}
