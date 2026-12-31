'use client'

import type { ReactNode } from 'react'

/** Native popover: opens without script, closes on Escape, outside tap or any link. */
export function MobileMenu({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <button
        type="button"
        popoverTarget="menu"
        className="flex h-11 items-center rounded-lg border border-input bg-card px-4 text-[15px] font-semibold lg:hidden"
      >
        {label}
      </button>
      <div
        id="menu"
        popover="auto"
        onClick={(event) => {
          if ((event.target as Element).closest('a')) event.currentTarget.hidePopover()
        }}
        className="inset-x-0 bottom-auto top-16 m-0 w-full max-w-none border-b border-border bg-card px-5 pb-6 pt-2 text-foreground shadow-lg backdrop:bg-foreground/30 sm:px-8"
      >
        {children}
      </div>
    </>
  )
}
