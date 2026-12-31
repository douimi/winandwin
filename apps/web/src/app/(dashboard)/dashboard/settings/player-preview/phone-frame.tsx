import { cn } from '@winandwin/ui'
import type { ReactNode } from 'react'

/** The player page is laid out at its real size, then the whole screen is scaled down. */
const SCREEN = { width: 390, height: 790 }

export function PhoneFrame({
  label,
  width = 272,
  className,
  children,
}: { label: string; width?: number; className?: string; children: ReactNode }) {
  const scale = width / SCREEN.width
  return (
    <figure
      aria-label={label}
      className={cn('mx-auto w-fit rounded-[2rem] bg-foreground p-2 shadow-lg', className)}
    >
      <div
        className="relative overflow-hidden rounded-[1.5rem]"
        style={{ width, height: SCREEN.height * scale }}
      >
        <div className="absolute left-0 top-0 origin-top-left" style={{ ...SCREEN, transform: `scale(${scale})` }}>
          {children}
        </div>
      </div>
    </figure>
  )
}
