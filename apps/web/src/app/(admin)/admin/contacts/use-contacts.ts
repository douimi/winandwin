'use client'

import { useCallback, useEffect, useState } from 'react'
import { refreshNotificationCounts } from '../../use-notification-counts'

export const CONTACT_STATUSES = ['new', 'contacted', 'converted', 'rejected'] as const
export type ContactStatus = (typeof CONTACT_STATUSES)[number]

export interface ContactRequest {
  id: string
  business_name: string
  contact_name: string
  email: string
  phone: string | null
  business_type: string | null
  message: string | null
  status: ContactStatus
  created_at: string
}

/** Postgres text dates ("2026-12-30 11:20:46+00") are not readable by every browser. */
function toIso(date: string) {
  return date.replace(' ', 'T').replace(/([+-]\d\d)$/, '$1:00')
}

export function useContacts() {
  const [contacts, setContacts] = useState<ContactRequest[] | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setFailed(false)
    try {
      const res = await fetch('/api/contact/list', { cache: 'no-store' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const { contacts: rows } = (await res.json()) as { contacts: ContactRequest[] }
      setContacts(rows.map((row) => ({ ...row, created_at: toIso(row.created_at) })))
    } catch {
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  /** Moves the card at once; puts it back and throws if the server refuses. */
  async function setStatus(contact: ContactRequest, status: ContactStatus) {
    const apply = (value: ContactStatus) =>
      setContacts((all) => all?.map((c) => (c.id === contact.id ? { ...c, status: value } : c)) ?? null)
    apply(status)
    try {
      const res = await fetch('/api/contact/status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: contact.id, status }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      refreshNotificationCounts()
    } catch (error) {
      apply(contact.status)
      throw error
    }
  }

  return { contacts, failed, load, setStatus }
}
