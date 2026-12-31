'use client'

import { createContext, useContext } from 'react'

interface MerchantContextValue {
  merchantId: string
  merchantTier: string
  merchantSlug: string | null
}

const MerchantContext = createContext<MerchantContextValue | null>(null)

export function MerchantProvider({
  merchantId,
  merchantTier,
  merchantSlug,
  children,
}: {
  merchantId: string
  merchantTier?: string
  merchantSlug?: string
  children: React.ReactNode
}) {
  return (
    <MerchantContext.Provider
      value={{ merchantId, merchantTier: merchantTier ?? 'free', merchantSlug: merchantSlug ?? null }}
    >
      {children}
    </MerchantContext.Provider>
  )
}

export function useMerchantId(): string {
  const ctx = useContext(MerchantContext)
  if (!ctx) {
    throw new Error('useMerchantId must be used within a MerchantProvider')
  }
  return ctx.merchantId
}

export function useMerchantTier(): string {
  const ctx = useContext(MerchantContext)
  if (!ctx) {
    throw new Error('useMerchantTier must be used within a MerchantProvider')
  }
  return ctx.merchantTier
}

/** Null when the merchant could not be loaded. */
export function useMerchantSlug(): string | null {
  const ctx = useContext(MerchantContext)
  if (!ctx) {
    throw new Error('useMerchantSlug must be used within a MerchantProvider')
  }
  return ctx.merchantSlug
}
