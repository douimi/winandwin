import { users } from '@winandwin/db'
import { eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { createApiToken } from '@/lib/api-token'
import { getDb } from '@/lib/db'
import { getSession } from '@/lib/session'

export const dynamic = 'force-dynamic'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787'
const SIGN_UP_WINDOW_MS = 15 * 60 * 1000

function fail(status: number, code: string, message: string) {
  return NextResponse.json({ success: false, error: { code, message } }, { status })
}

/**
 * Create the merchant of the current user (sign-up and onboarding).
 *
 * Moderated sign-ups are refused a session, so the form's email is accepted
 * instead, only for an account that is pending, just created and has no shop.
 */
export async function POST(request: NextRequest) {
  let body: { email?: string }
  try {
    body = await request.json()
  } catch {
    return fail(400, 'VALIDATION_ERROR', 'Invalid JSON')
  }

  const session = await getSession()
  const email = body.email?.trim().toLowerCase()
  if (!session && !email) return fail(401, 'UNAUTHORIZED', 'Please sign in again.')

  const [user] = await getDb()
    .select()
    .from(users)
    .where(session ? eq(users.id, session.user.id) : eq(users.email, email!))
    .limit(1)
  const isFreshSignUp =
    user?.activationStatus === 'pending' &&
    Date.now() - user.createdAt.getTime() < SIGN_UP_WINDOW_MS
  if (!user || (!session && !isFreshSignUp)) {
    return fail(401, 'UNAUTHORIZED', 'Please sign in again.')
  }
  if (user.merchantId) return fail(409, 'ALREADY_EXISTS', 'This account already has a business.')

  const res = await fetch(`${API_BASE}/api/v1/merchants`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${await createApiToken(user.id, null)}`,
    },
    body: JSON.stringify(body),
  })
  return new NextResponse(await res.text(), {
    status: res.status,
    headers: { 'Content-Type': 'application/json' },
  })
}
