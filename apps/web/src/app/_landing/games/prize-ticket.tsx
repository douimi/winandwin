import type { Copy } from '../copy'
import styles from '../landing.module.css'
import type { Prize } from '../trades'

export type PlayCopy = Copy['play']

const PAPER = ['bg-coral', 'bg-azure', 'bg-amber', 'bg-raspberry', 'bg-ribbon']

/** The coupon a win turns into, with a throw of paper squares behind it. */
export function PrizeTicket({
  prize,
  shop,
  code,
  validUntil,
  copy,
}: { prize: Prize; shop: string; code: string; validUntil: string; copy: PlayCopy }) {
  return (
    <div className="relative">
      <div aria-hidden="true" className="absolute left-1/2 top-1/2">
        {Array.from({ length: 20 }, (_, i) => {
          const angle = (i / 20) * Math.PI * 2
          const reach = 150 + (i % 4) * 34
          return (
            <span
              key={angle}
              className={`${styles.paper} ${PAPER[i % PAPER.length]} absolute size-3 rounded-[3px]`}
              style={
                {
                  '--x': `${Math.round(Math.cos(angle) * reach)}px`,
                  '--y': `${Math.round(Math.sin(angle) * reach)}px`,
                  '--r': `${(i % 2 ? 1 : -1) * (160 + i * 14)}deg`,
                } as React.CSSProperties
              }
            />
          )
        })}
      </div>
      <div className={`${styles.pop} drop-shadow-[0_14px_22px_rgb(20_23_43/0.22)]`}>
        <div className="ticket rounded-xl bg-card text-center text-foreground [--notch-y:66%]">
          <div className="flex h-[132px] flex-col items-center justify-center px-6">
            <p className="font-display text-sm font-bold text-primary">{copy.won}</p>
            <p className="mt-1 text-2xl leading-none" aria-hidden="true">
              {prize.emoji}
            </p>
            <p className="mt-1.5 font-display text-xl font-bold leading-tight">{prize.name}</p>
            <p className="max-w-full truncate text-sm text-muted-foreground">
              {copy.wonAt} {shop}
            </p>
          </div>
          <div className="mx-5 flex h-[68px] items-center justify-between gap-3 border-t-2 border-dashed border-border text-left text-xs text-muted-foreground">
            <span>
              {copy.code}
              <b className="block font-display text-[15px] tabular-nums text-foreground">{code}</b>
            </span>
            <span className="text-right">
              {copy.validUntil}
              <b className="block font-display text-[15px] text-foreground">{validUntil}</b>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
