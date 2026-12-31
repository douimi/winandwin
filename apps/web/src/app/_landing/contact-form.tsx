'use client'

import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { shopName, useShop } from './shop-store'
import type { Trade } from './trades'

interface FormCopy {
  send: string
  sending: string
  sentTitle: string
  sentText: string
  error: string
}

const BUSINESS_TYPE: Record<Trade, string> = {
  cafe: 'cafe',
  restaurant: 'restaurant',
  salon: 'salon',
  shop: 'retail',
}

/** Sends the fields the server rendered; the hero's shop name and the chosen plan come pre-filled. */
export function ContactForm({ copy, children }: { copy: FormCopy; children: ReactNode }) {
  const form = useRef<HTMLFormElement>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const { name, trade, plan } = useShop()

  useEffect(() => {
    const shop = shopName(name)
    if (!shop) return
    fill(form.current, 'businessName', shop)
    fill(form.current, 'businessType', BUSINESS_TYPE[trade])
  }, [name, trade])

  useEffect(() => {
    if (plan) fill(form.current, 'message', plan)
  }, [plan])

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setStatus('sending')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      })
      setStatus(response.ok ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="flex flex-col justify-center rounded-2xl bg-success-soft p-8 lg:min-h-[420px]">
        <h3 className="text-2xl">{copy.sentTitle}</h3>
        <p className="mt-2 max-w-[44ch] text-lg leading-relaxed">{copy.sentText}</p>
      </div>
    )
  }

  return (
    <form
      ref={form}
      onSubmit={send}
      onInput={(event) => {
        // What the visitor typed here is theirs: the page stops filling it
        ;(event.target as HTMLElement).dataset.typed = 'true'
      }}
      className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-8"
    >
      {children}
      {status === 'error' && (
        <p role="alert" className="rounded-lg bg-destructive-soft px-4 py-3 text-destructive">
          {copy.error}
        </p>
      )}
      <button
        type="submit"
        disabled={status === 'sending'}
        className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-foreground px-6 text-base font-semibold text-background transition-colors hover:bg-foreground/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-60"
      >
        {status === 'sending' ? copy.sending : copy.send}
      </button>
    </form>
  )
}

function fill(form: HTMLFormElement | null, name: string, value: string) {
  const field = form?.elements.namedItem(name)
  if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement) {
    if (!field.dataset.typed) field.value = value
  }
}
