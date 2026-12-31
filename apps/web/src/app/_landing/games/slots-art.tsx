export const CELL = 76

/** Three reels in their frame. `strips` are read top to bottom; each rests on its last symbol. */
export function SlotsArt({
  strips,
  reel,
}: { strips: string[][]; reel?: (index: number, element: HTMLDivElement | null) => void }) {
  return (
    <div aria-hidden="true" className="rounded-2xl bg-foreground p-3">
      <div className="grid grid-cols-3 gap-2">
        {strips.map((strip, i) => (
          // Reels never reorder
          <div key={i} className="overflow-hidden rounded-lg bg-card" style={{ height: CELL }}>
            <div
              ref={reel && ((element) => reel(i, element))}
              style={{ transform: `translateY(${-(strip.length - 1) * CELL}px)` }}
            >
              {strip.map((symbol, row) => (
                <span
                  key={row}
                  className="flex items-center justify-center text-4xl"
                  style={{ height: CELL, width: CELL }}
                >
                  {symbol}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
