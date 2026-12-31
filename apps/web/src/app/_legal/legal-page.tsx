import type { Metadata } from 'next'
import { COPY } from '../_landing/copy'
import { marketingMetadata } from '../_landing/routes'
import { SiteFooter } from '../_landing/site-footer'
import { SiteNav } from '../_landing/site-nav'
import type { Lang } from '../_landing/text'
import { WRAP } from '../_landing/ui'

export type LegalBlock =
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'callout'; tone: 'info' | 'warn'; text: string }
  | { type: 'sub'; text: string }

interface LegalText {
  heading: string
  body: LegalBlock[]
}

export interface LegalSection {
  id: string
  fr: LegalText
  en: LegalText
}

interface LegalHead {
  title: string
  intro: string
  lastUpdated: string
}

export interface LegalDocument {
  path: string
  description: string
  fr: LegalHead
  en: LegalHead
  sections: LegalSection[]
}

export function legalMetadata(lang: Lang, document: LegalDocument): Metadata {
  const description = lang === 'fr' ? document.description : document.en.intro
  return marketingMetadata(lang, document.path, `${document[lang].title} | Win & Win`, description)
}

/** Shared page of the privacy policy, the terms and the confidentiality notice. */
export function LegalPage({ lang, document }: { lang: Lang; document: LegalDocument }) {
  const copy = COPY[lang]
  const head = document[lang]
  const contents = (
    <ul className="text-[15px] leading-snug">
      {document.sections.map((section) => (
        <li key={section.id}>
          <a href={`#${section.id}`} className="block py-2.5 text-muted-foreground hover:text-foreground hover:underline hover:underline-offset-4 lg:py-1.5">
            {section[lang].heading}
          </a>
        </li>
      ))}
    </ul>
  )

  return (
    <div lang={lang}>
      <SiteNav lang={lang} copy={copy.nav} path={document.path} />
      <main id="top" className="bg-card">
        <div className={`${WRAP} pb-20 pt-12 lg:pb-28 lg:pt-20`}>
          <h1 className="text-4xl leading-[1.08] sm:text-[52px]">{head.title}</h1>
          <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-muted-foreground">{head.intro}</p>
          <p className="mt-3 text-[15px]">
            {copy.legal.updated} <b className="font-semibold">{head.lastUpdated}</b>
          </p>

          <div className="mt-10 grid gap-10 border-t border-border pt-10 lg:mt-14 lg:grid-cols-[280px_1fr] lg:gap-20 lg:pt-14">
            <details className="rounded-xl border border-border px-5 py-1 lg:hidden">
              <summary className="cursor-pointer py-3 font-semibold">{copy.legal.contents}</summary>
              {contents}
            </details>
            <nav aria-labelledby="contents" className="hidden max-h-[calc(100svh-8rem)] self-start overflow-y-auto lg:sticky lg:top-24 lg:block">
              <h2 id="contents" className="mb-2 text-lg">
                {copy.legal.contents}
              </h2>
              {contents}
            </nav>
            <article className="max-w-[68ch] space-y-12">
              {document.sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-24">
                  <h2 className="text-2xl">{section[lang].heading}</h2>
                  <div className="mt-4 space-y-4 leading-relaxed">
                    {section[lang].body.map((block, i) => (
                      // Static text, never reordered
                      <Block key={`${section.id}-${i}`} block={block} />
                    ))}
                  </div>
                </section>
              ))}
            </article>
          </div>
        </div>
      </main>
      <SiteFooter lang={lang} copy={copy} />
    </div>
  )
}

function Block({ block }: { block: LegalBlock }) {
  switch (block.type) {
    case 'p':
      return <p>{block.text}</p>
    case 'sub':
      return <h3 className="pt-2 text-lg">{block.text}</h3>
    case 'ul':
    case 'ol': {
      const List = block.type
      return (
        <List className={`space-y-2 pl-5 ${List === 'ul' ? 'list-disc' : 'list-decimal'}`}>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </List>
      )
    }
    case 'callout':
      return (
        <p className={`rounded-xl px-5 py-4 ${block.tone === 'warn' ? 'bg-warning-soft' : 'bg-secondary'}`}>
          {block.text}
        </p>
      )
  }
}
