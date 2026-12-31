import type { ReactNode } from 'react'

export const gameButton =
  'inline-flex h-12 min-w-44 items-center justify-center rounded-lg bg-foreground px-6 text-base font-semibold text-background transition-[background-color,scale] duration-150 ease-out hover:bg-foreground/85 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-60'

/** Same frame for the still picture and the live game, so loading one over the other moves nothing. */
export function GameShell({
  children,
  action,
  prize,
  short,
}: { children: ReactNode; action: ReactNode; prize?: ReactNode; short?: boolean }) {
  return (
    <div className="flex h-full flex-col items-center">
      <div className={`relative flex w-full items-center justify-center ${short ? 'h-[208px] lg:h-[264px]' : 'h-[264px]'}`}>
        {children}
        {prize && (
          <div role="status" className="absolute inset-x-0 top-1/2 z-10 mx-auto w-[272px] -translate-y-1/2">
            {prize}
          </div>
        )}
      </div>
      <div className="mt-6 flex h-12 items-center">{action}</div>
    </div>
  )
}
