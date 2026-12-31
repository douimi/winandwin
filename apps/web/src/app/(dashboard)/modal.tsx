'use client'

import { cn } from '@winandwin/ui'
import { X } from 'lucide-react'
import { type ReactNode, useEffect, useId, useRef } from 'react'
import { useApp } from '@/lib/i18n/app-lang-context'

/** Bottom sheet on phones, centred dialog from `sm`. Native, so focus and Escape are handled. */
export function Modal({
  title,
  open,
  onClose,
  className,
  children,
}: { title: string; open: boolean; onClose: () => void; className?: string; children: ReactNode }) {
  const { txt } = useApp()
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog || dialog.open === open) return
    if (open) dialog.showModal()
    else dialog.close()
  }, [open])

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes a native dialog
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={cn(
        'mx-auto mb-0 mt-auto max-h-[92dvh] w-full max-w-lg overscroll-contain rounded-t-2xl bg-card text-left text-foreground shadow-lg',
        'translate-y-0 transition-transform duration-200 ease-out starting:translate-y-6 sm:my-auto sm:rounded-2xl',
        'backdrop:bg-foreground/50',
        className,
      )}
    >
      {open && (
        <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 id={titleId} className="pt-2 text-xl leading-tight">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={txt.commonClose}
              className="-mr-2 flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <X className="size-5" />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}
