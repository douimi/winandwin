import type { Copy } from './copy'
import { H2, WRAP } from './ui'

export function FaqSection({ copy }: { copy: Copy['faq'] }) {
  return (
    <section id="faq" className="scroll-mt-16 bg-card py-20 lg:py-28">
      <div className={`${WRAP} grid gap-10 lg:grid-cols-[400px_1fr] lg:gap-20`}>
        <h2 className={H2}>{copy.title}</h2>
        <div className="border-b border-border">
          {copy.items.map((item, i) => (
            <details key={item.q} open={i === 0} className="group border-t border-border">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold hover:text-primary focus-visible:outline-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
                {item.q}
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 shrink-0 stroke-current" strokeWidth="2" strokeLinecap="round">
                  <path d="M2 8h12" />
                  <path d="M8 2v12" className="group-open:hidden" />
                </svg>
              </summary>
              <p className="max-w-[64ch] pb-6 leading-relaxed text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
