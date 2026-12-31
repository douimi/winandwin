import { eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { users } from '@winandwin/db'
import { auth } from './auth'
import { getDb } from './db'

// Layouts and pages of one request each need the session and the user row:
// React's cache makes them share a single lookup. It never outlives a request.
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() })
})

export async function requireSession() {
  const session = await getSession()
  if (!session) {
    redirect('/sign-in')
  }
  return session
}

/**
 * Returns the merchantId for the currently logged-in user.
 * Queries the user row because better-auth does not expose custom columns
 * on the session object by default.
 */
export const getUserInfo = cache(
  async (userId: string): Promise<{ merchantId: string | null; isAdmin: boolean }> => {
    const [row] = await getDb()
      .select({ merchantId: users.merchantId, isAdmin: users.isAdmin })
      .from(users)
      .where(eq(users.id, userId))
    return { merchantId: row?.merchantId ?? null, isAdmin: row?.isAdmin ?? false }
  },
)

/** @deprecated Use getUserInfo instead */
export async function getMerchantId(userId: string): Promise<string | null> {
  const info = await getUserInfo(userId)
  return info.merchantId
}

/**
 * Convenience: require session + resolve merchantId + isAdmin in one call.
 */
export async function requireSessionWithMerchant() {
  const session = await requireSession()
  const { merchantId, isAdmin } = await getUserInfo(session.user.id)
  return { session, merchantId, isAdmin }
}

/**
 * True when the current request comes from a signed-in admin. Layout guards
 * don't protect route handlers or server actions: each of them must call this.
 */
export async function isAdminRequest(): Promise<boolean> {
  const session = await getSession()
  if (!session) return false
  return (await getUserInfo(session.user.id)).isAdmin
}
