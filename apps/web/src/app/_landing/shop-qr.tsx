'use client'

import { useEffect, useState } from 'react'
import { shopLink, shopName, useShop } from './shop-store'

interface Qr {
  path: string
  size: number
}

/** Real QR code of this page with the visitor's shop filled in; the server draws the first one. */
export function ShopQr({ fallback, label }: { fallback: Qr; label: string }) {
  const { name, trade } = useShop()
  const [qr, setQr] = useState(fallback)
  const shop = shopName(name)

  useEffect(() => {
    if (!shop && trade === 'cafe') return setQr(fallback)
    let current = true
    const timer = setTimeout(async () => {
      const { qrPath } = await import('./qr-code')
      if (current) setQr(qrPath(shopLink(window.location.origin, window.location.pathname, shop, trade)))
    }, 300)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [shop, trade, fallback])

  return (
    <svg viewBox={`-2 -2 ${qr.size + 4} ${qr.size + 4}`} role="img" aria-label={label} shapeRendering="crispEdges" className="block size-full">
      <path d={qr.path} className="fill-foreground" />
    </svg>
  )
}
