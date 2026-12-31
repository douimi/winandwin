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
 * Moderated sign-ups have no session yet, so the user id sent by the form is
 * accepted only for an account that is pending, just created, and has the
 * same email.
 */
export async function POST(request: NextRequest) {
  let body: { userId?: string; email?: string }
  try {
    body = await request.json()
  } catch {
    return fail(400, 'VALIDATION_ERROR', 'Invalid JSON')
  }

  const session = await getSession()
  const userId = session?.user.id ?? body.userId
  if (!userId) return fail(401, 'UNAUTHORIZED', 'Please sign in again.')

  const [user] = await getDb().select().from(users).where(eq(users.id, userId)).limit(1)
  const isFreshSignUp =
    user?.activationStatus === 'pending' &&
    user.email.toLowerCase() === body.email?.toLowerCase() &&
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
