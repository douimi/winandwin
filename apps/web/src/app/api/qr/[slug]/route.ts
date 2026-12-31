import { NextRequest, NextResponse } from 'next/server'
import QRCode from 'qrcode'
import { getPlayerUrl } from '@/lib/player-url'

// The image only depends on the URL. Browsers keep it a day, the CDN until the
// next deployment (the player address is a build-time setting).
const CACHE_CONTROL = 'public, max-age=86400, s-maxage=31536000'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params
  // ?game=<id> encodes the link of one specific game instead of the main URL
  const gameId = _request.nextUrl.searchParams.get('game')
  if (gameId && !/^[\w-]{1,64}$/.test(gameId)) {
    return NextResponse.json({ error: 'Invalid game id' }, { status: 400 })
  }
  const url = getPlayerUrl(slug, gameId)
  const filename = gameId ? `qr-${slug}-${gameId.slice(0, 8)}` : `qr-${slug}`

  const format = _request.nextUrl.searchParams.get('format') || 'png'

  if (format === 'svg') {
    const svg = await QRCode.toString(url, {
      type: 'svg',
      margin: 2,
      errorCorrectionLevel: 'H',
    })
    return new NextResponse(svg, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Content-Disposition': `inline; filename="${filename}.svg"`,
        'Cache-Control': CACHE_CONTROL,
      },
    })
  }

  // PNG buffer
  const buffer = await QRCode.toBuffer(url, {
    width: 1024,
    margin: 2,
    errorCorrectionLevel: 'H',
  })

  return new NextResponse(buffer as unknown as BodyInit, {
    headers: {
      'Content-Type': 'image/png',
      'Content-Disposition': `inline; filename="${filename}.png"`,
      'Cache-Control': CACHE_CONTROL,
    },
  })
}
