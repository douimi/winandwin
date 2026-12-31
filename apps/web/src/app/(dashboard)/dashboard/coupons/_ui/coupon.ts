export type CouponState = 'ready' | 'early' | 'used' | 'expired' | 'revoked'

interface CouponDates {
  status: string
  validFrom: string
  validUntil: string
}

/** What the coupon is worth right now: "active" in the database may be out of its dates. */
export function couponState(coupon: CouponDates): CouponState {
  if (coupon.status === 'redeemed') return 'used'
  if (coupon.status === 'expired') return 'expired'
  if (coupon.status !== 'active') return 'revoked'
  const now = Date.now()
  if (now > new Date(coupon.validUntil).getTime()) return 'expired'
  if (now < new Date(coupon.validFrom).getTime()) return 'early'
  return 'ready'
}

/** Accepts a typed code, a pasted one with spaces, or the link inside the coupon's QR code. */
export function readCouponCode(input: string): string {
  const fromLink = input.match(/\/validate\/([^/?#\s]+)/i)?.[1]
  return (fromLink ?? input).replace(/\s+/g, '').toUpperCase().slice(0, 24)
}
