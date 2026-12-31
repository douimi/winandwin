import type { Copy } from './copy'
import { pagePath, SITE_URL } from './routes'
import { qrPath } from './qr-code'
import { FirstPrize, ShopName } from './shop-leaves'
import { ShopQr } from './shop-qr'
import type { Lang } from './text'
import { H2, WRAP } from './ui'

export function How({ lang, copy }: { lang: Lang; copy: Copy['how'] }) {
  const homeQr = qrPath(`${SITE_URL}${pagePath(lang)}?type=cafe#jouer`)
  return (
    <section id="how-it-works" className="scroll-mt-16 bg-card py-20 lg:py-28">
      <div className={`${WRAP} grid gap-12 lg:grid-cols-[500px_1fr] lg:gap-20`}>
        <div className="order-2 lg:order-1">
          <div className="flex justify-center rounded-2xl bg-amber px-6 pb-12 pt-10">
            <TableTent>
              <p className="flex h-16 items-center justify-center text-balance font-display text-[26px] font-bold leading-[1.15] tracking-tight [overflow-wrap:anywhere]">
                <span className="line-clamp-2">
                  <ShopName lang={lang} />
                </span>
              </p>
              <div className="mx-auto size-[190px]">
                <ShopQr fallback={homeQr} label="QR code" />
              </div>
              <p className="mt-3 font-display text-xl font-bold">{copy.tentTitle}</p>
              <p className="mt-0.5 text-[15px] text-muted-foreground">
                {copy.tentPrize} <FirstPrize lang={lang} />
              </p>
            </TableTent>
          </div>
          <p className="mt-4 hidden text-[15px] font-medium lg:block">{copy.tentScan}</p>
          <p className="mt-4 text-[15px] font-medium lg:hidden">{copy.tentPhone}</p>
        </div>

        <div className="order-1 lg:order-2">
          <h2 className={H2}>{copy.title}</h2>
          <ol className="mt-10">
            {copy.steps.map((step, i) => (
              <li key={step.title} className="flex gap-5 border-t border-border py-6 last:pb-0">
                <span className="w-9 shrink-0 font-display text-[32px] font-bold leading-none text-primary tabular-nums">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-xl">{step.title}</h3>
                  <p className="mt-1 max-w-[52ch] leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/** Folded card standing on a table. */
function TableTent({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-[280px]">
      <div aria-hidden="true" className="mx-3 h-4 rounded-t-md bg-foreground/15" />
      <div className="relative rounded-lg bg-card px-6 pb-7 pt-6 text-center shadow-lg">{children}</div>
      <div aria-hidden="true" className="mx-auto h-3 w-[104%] -translate-x-[2%] rounded-b-lg bg-foreground" />
    </div>
  )
}
