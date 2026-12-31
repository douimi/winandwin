'use client'

import { cn } from '@winandwin/ui'
import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Native dialog: the browser handles focus, Escape and the inert background.
 * Mount it to open it. A sheet at the bottom on phones, centred from sm up.
 */
export function Modal({
  title,
  closeLabel,
  onClose,
  className,
  children,
}: { title: string; closeLabel: string; onClose: () => void; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog?.open) dialog?.showModal()
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
    }
  }, [])

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes a native dialog
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => event.target === ref.current && onClose()}
      className={cn(
        'mx-0 mb-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-2xl bg-card p-0 text-foreground shadow-lg backdrop:bg-foreground/50 sm:m-auto sm:max-w-lg sm:rounded-2xl',
        className,
      )}
    >
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-xl leading-tight">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="-mr-2 -mt-2 inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
