import { NextResponse } from 'next/server'
import { createApiToken } from '@/lib/api-token'
import { getSession, getUserInfo } from '@/lib/session'

export const dynamic = 'force-dynamic'

/** Exchange the session cookie for a short-lived API token (see lib/api.ts). */
export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { merchantId } = await getUserInfo(session.user.id)
  return NextResponse.json(
    { token: await createApiToken(session.user.id, merchantId) },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
