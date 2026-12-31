import { type NextRequest, NextResponse } from 'next/server'
import QRCode from 'qrcode'

/** QR code of a coupon, for the coupon email. Staff scan it to validate. */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  if (!/^[\w-]{4,20}$/.test(code)) {
    return NextResponse.json({ error: 'Invalid code' }, { status: 400 })
  }
  const png = await QRCode.toBuffer(`https://winandwin.club/validate/${code}`, { width: 360, margin: 1 })
  return new NextResponse(png as unknown as BodyInit, {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=604800, immutable' },
  })
}
