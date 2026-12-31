'use client'

import { Button } from '@winandwin/ui'
import { ArrowRight, Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Field, TextArea, describedBy } from '../settings/ui/field'
import { Modal } from '../settings/ui/modal'
import { Notice } from '../settings/ui/notice'
import type { Tier } from './plans'
import type { UpgradeText } from './text'

/** Sends the upgrade request to the team; nothing is charged here. */
export function RequestDialog({
  merchantId,
  current,
  desired,
  text,
  onClose,
}: { merchantId: string; current: Tier; desired: Tier; text: UpgradeText; onClose: () => void }) {
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const name = text.names[desired]

  async function submit(event: FormEvent) {
    event.preventDefault()
    setStatus('sending')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'upgrade_request',
          merchantId,
          currentPlan: current,
          desiredPlan: desired,
          message: message || undefined,
        }),
      })
      setStatus(response.ok ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <Modal title={text.sentTitle} closeLabel={text.close} onClose={onClose}>
        <div role="status" className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-success text-success-foreground">
            <Check aria-hidden="true" className="size-6" strokeWidth={3} />
          </span>
          <p className="text-[15px]">{text.sentBody(name)}</p>
        </div>
        <Button type="button" variant="ink" className="mt-6 h-11 w-full sm:w-auto" onClick={onClose}>
          {text.back}
        </Button>
      </Modal>
    )
  }

  return (
    <Modal title={text.formTitle(name)} closeLabel={text.close} onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <dl className="flex items-center gap-4 rounded-lg bg-secondary px-4 py-3">
          <div>
            <dt className="text-[13px] text-muted-foreground">{text.formFrom}</dt>
            <dd className="font-semibold">{text.names[current]}</dd>
          </div>
          <ArrowRight aria-hidden="true" className="size-5 text-muted-foreground" />
          <div>
            <dt className="text-[13px] text-muted-foreground">{text.formTo}</dt>
            <dd className="font-semibold">{name}</dd>
          </div>
        </dl>
        <Field id="message" label={text.message} help={text.messageHelp}>
          <TextArea
            {...describedBy('message')}
            rows={4}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </Field>
        {status === 'error' && <Notice tone="danger">{text.error}</Notice>}
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button type="submit" className="h-11" disabled={status === 'sending'}>
            {status === 'sending' ? text.sending : text.send}
          </Button>
          <Button type="button" variant="outline" className="h-11" onClick={onClose}>
            {text.cancel}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
