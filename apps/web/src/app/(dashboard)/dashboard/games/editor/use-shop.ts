'use client'

import { useEffect, useState } from 'react'
import { fetchMerchant } from '@/lib/api'
import { useMerchantId } from '@/lib/merchant-context'
import { DEFAULT_LOOK, type GameLook, lookOf } from '../preview/look'

export interface Shop {
  name: string
  category: string
  look: GameLook
}

/** Null while loading; neutral values when the shop cannot be read. */
export function useShop(): Shop | null {
  const merchantId = useMerchantId()
  const [shop, setShop] = useState<Shop | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchMerchant(merchantId)
      .then((m) => ({ name: m.name, category: m.category as string, look: lookOf(m) }))
      .catch(() => ({ name: '', category: 'other', look: DEFAULT_LOOK }))
      .then((value) => !cancelled && setShop(value))
    return () => {
      cancelled = true
    }
  }, [merchantId])

  return shop
}
