'use client'

import { X } from 'lucide-react'
import { type ReactNode, useId, useLayoutEffect, useRef } from 'react'
import { type Lang, UI_TEXT } from './text'

/** Dialog on a computer, bottom sheet on a phone. Render it only while it is open. */
export function Modal({
  title,
  lang,
  onClose,
  children,
  footer,
}: { title: string; lang: Lang; onClose: () => void; children: ReactNode; footer: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-auto max-h-[92dvh] w-full max-w-md translate-y-0 overscroll-contain rounded-2xl bg-card p-0 text-foreground shadow-lg transition-transform duration-200 ease-out backdrop:bg-foreground/50 starting:translate-y-6 max-sm:mb-0 max-sm:max-w-full max-sm:rounded-b-none"
    >
      <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-xl leading-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={UI_TEXT[lang].close}
            className="-mr-2 -mt-2 inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="mt-2 text-[15px]">{children}</div>
        <div className="mt-6 flex gap-2 [&>button]:h-11 [&>button]:flex-1">{footer}</div>
      </div>
    </dialog>
  )
}
