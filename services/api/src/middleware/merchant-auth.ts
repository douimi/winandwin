import type { Database } from '@winandwin/db'
import { verifyMerchantToken } from '@winandwin/shared/merchant-token'
import { createMiddleware } from 'hono/factory'
import type { AppEnv } from '../types'

/**
 * Requires a merchant token (Authorization: Bearer) and exposes the caller's
 * merchantId / userId. A request naming another merchant is refused here, so
 * handlers may keep reading `merchantId` from the query.
 */
export const merchantAuth = createMiddleware<AppEnv>(async (c, next) => {
  const token = c.req.header('authorization')?.match(/^Bearer (.+)$/i)?.[1]
  const claims = token ? await verifyMerchantToken(token, c.env.ADMIN_API_KEY) : null
  if (!claims) {
    return c.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Please sign in again.' } },
      401,
    )
  }

  // A user without a merchant may only create one
  const isMerchantCreation = c.req.method === 'POST' && c.req.path === '/api/v1/merchants'
  const requested = c.req.query('merchantId')
  if (
    (!claims.mid && !isMerchantCreation) ||
    (requested !== undefined && requested !== claims.mid)
  ) {
    return c.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'Not allowed' } },
      403,
    )
  }

  c.set('userId', claims.uid)
  if (claims.mid) c.set('merchantId', claims.mid)
  await next()
})

/**
 * Guards /:id routes: the resource must belong to the caller's merchant.
 * Unknown and foreign ids get the same 404, so ids can't be probed.
 */
export function ownedBy(findMerchantId: (db: Database, id: string) => Promise<string | undefined>) {
  return createMiddleware<AppEnv>(async (c, next) => {
    const id = c.req.param('id')
    const owner = id ? await findMerchantId(c.get('db'), id) : undefined
    if (!owner || owner !== c.get('merchantId')) {
      return c.json({ success: false, error: { code: 'NOT_FOUND', message: 'Not found' } }, 404)
    }
    await next()
  })
}
