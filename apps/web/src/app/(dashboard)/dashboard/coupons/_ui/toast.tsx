'use client'

import { CircleAlert, CircleCheck, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { type Lang, UI_TEXT } from './text'

interface Message {
  tone: 'success' | 'error'
  text: string
}

/** Feedback pinned to the bottom of the screen, wherever the page is scrolled. */
export function useToast(lang: Lang) {
  const [message, setMessage] = useState<Message | null>(null)
  const notify = useCallback((tone: Message['tone'], text: string) => setMessage({ tone, text }), [])

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(null), 5000)
    return () => clearTimeout(timer)
  }, [message])

  const Icon = message?.tone === 'error' ? CircleAlert : CircleCheck
  const toast = (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-[max(1.25rem,calc(env(safe-area-inset-bottom)+5rem))] z-50 flex justify-center lg:bottom-6"
    >
      {message && (
        <div
          role={message.tone === 'error' ? 'alert' : 'status'}
          className={`pointer-events-auto flex max-w-md items-center gap-3 rounded-xl py-1.5 pl-4 pr-1.5 shadow-lg ${
            message.tone === 'error' ? 'bg-destructive text-white' : 'bg-foreground text-background'
          }`}
        >
          <Icon aria-hidden="true" className="size-5 shrink-0" />
          <p className="flex-1 text-sm font-semibold">{message.text}</p>
          <button
            type="button"
            onClick={() => setMessage(null)}
            aria-label={UI_TEXT[lang].close}
            className="inline-flex size-10 items-center justify-center rounded-lg hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="size-4" />
          </button>
        </div>
      )}
    </div>
  )

  return { toast, notify }
}
