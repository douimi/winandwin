import type { ReactNode } from 'react'

/**
 * The printed card: the logo's gift box, with the QR code where the ribbon is
 * tied. Sized in container units, so the preview and the paper are identical.
 */
export function TableCard({
  shopName,
  phrase,
  gameName,
  steps,
  qrSrc,
}: { shopName: string; phrase: string; gameName?: string; steps: string[]; qrSrc: string }) {
  return (
    <div className="aspect-[105/148] w-full overflow-hidden bg-white text-foreground [container-type:inline-size] [print-color-adjust:exact]">
      <div className="flex h-full flex-col items-center justify-between px-[7cqw] pb-[4.5cqw] pt-[7cqw] text-center">
        <div className="w-full">
          <p className="line-clamp-1 text-[5cqw] font-semibold leading-tight">{shopName}</p>
          <p className="mt-[1.5cqw] line-clamp-2 text-balance font-display text-[8.6cqw] font-bold leading-[1.02] tracking-tight">
            {phrase}
          </p>
        </div>

        <GiftBox>
          <img src={qrSrc} alt="" className="block w-full" />
        </GiftBox>

        <div className="w-full">
          {gameName && <p className="mb-[2.5cqw] line-clamp-1 font-display text-[5cqw] font-bold">{gameName}</p>}
          <ol className="grid grid-cols-[1fr_1.5fr_1fr] gap-[2cqw] text-[3.5cqw] font-semibold leading-tight">
            {steps.map((step, i) => (
              <li key={step}>
                <span className="block font-display text-[5.5cqw] font-bold">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
          <p className="mt-[3cqw] text-[2.6cqw] text-muted-foreground">winandwin.club</p>
        </div>
      </div>
    </div>
  )
}

function GiftBox({ children }: { children: ReactNode }) {
  return (
    <div className="relative mt-[9cqw] size-[58cqw]">
      <svg
        viewBox="0 0 60 24"
        aria-hidden="true"
        className="absolute -top-[8.7cqw] left-1/2 w-[24cqw] -translate-x-1/2 fill-none stroke-ribbon"
        strokeWidth="5"
        strokeLinejoin="round"
      >
        <path d="M30 22C16 24 5 18 7 9s18-5 23 13ZM30 22c14 2 25-4 23-13s-18-5-23 13Z" />
      </svg>
      <div className="grid size-full grid-cols-2 grid-rows-2 overflow-hidden rounded-[3cqw]">
        <span className="bg-coral" />
        <span className="bg-azure" />
        <span className="bg-amber" />
        <span className="bg-raspberry" />
      </div>
      <span className="absolute inset-y-0 left-1/2 w-[6cqw] -translate-x-1/2 bg-ribbon" />
      <span className="absolute inset-x-0 top-1/2 h-[6cqw] -translate-y-1/2 bg-ribbon" />
      <div className="absolute left-1/2 top-1/2 w-[44cqw] -translate-x-1/2 -translate-y-1/2 rounded-[2.5cqw] bg-white p-[1cqw]">
        {children}
      </div>
    </div>
  )
}
