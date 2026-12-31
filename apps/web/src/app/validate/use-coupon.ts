'use client'

import { useCallback, useEffect, useState } from 'react'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787'

export interface PublicCoupon {
  code: string
  status: string
  prizeName: string
  prizeDescription: string | null
  redemptionConditions?: string[]
  merchantName: string
  validFrom: string
  validUntil: string
  redeemedAt: string | null
}

export type Lookup =
  | { step: 'loading' | 'missing' | 'failed' | 'limited' }
  | { step: 'found'; coupon: PublicCoupon; justRedeemed?: boolean }

export type PinResult = 'ok' | 'wrong' | 'limited' | 'failed' | 'changed'

// These two calls are public: no session, so not the dashboard's API client
async function call(path: string, init?: RequestInit) {
  const res = await fetch(`${API_BASE}/api/v1/coupons${path}`, {
    ...init,
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  })
  const json = await res.json()
  return { status: res.status, data: json.data, error: json.error?.code as string | undefined, ok: json.success }
}

export function useCoupon(code: string) {
  const [lookup, setLookup] = useState<Lookup>({ step: 'loading' })

  const load = useCallback(async () => {
    setLookup({ step: 'loading' })
    try {
      const result = await call(`/lookup/${encodeURIComponent(code)}`)
      if (result.ok) setLookup({ step: 'found', coupon: result.data })
      else if (result.status === 404) setLookup({ step: 'missing' })
      else setLookup({ step: result.status === 429 ? 'limited' : 'failed' })
    } catch {
      setLookup({ step: 'failed' })
    }
  }, [code])

  useEffect(() => {
    load()
  }, [load])

  async function redeem(coupon: PublicCoupon, pin: string): Promise<PinResult> {
    try {
      const result = await call('/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: coupon.code, pin }),
      })
      if (result.ok) {
        setLookup({
          step: 'found',
          justRedeemed: true,
          coupon: { ...coupon, status: 'redeemed', redeemedAt: result.data.redeemedAt },
        })
        return 'ok'
      }
      if (result.status === 429) return 'limited'
      if (result.error === 'INVALID_PIN') return 'wrong'
      if (result.status >= 500) return 'failed'
      // Used, expired or cancelled in the meantime: show its real state
      await load()
      return 'changed'
    } catch {
      return 'failed'
    }
  }

  return { lookup, load, redeem }
}
