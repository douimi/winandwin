import 'server-only'
import { cache } from 'react'
import { fetchMerchant } from './api'
import { createApiToken } from './api-token'

/** API token of the signed-in merchant, minted once per request. */
export const getApiToken = cache(createApiToken)

/**
 * The signed-in user's merchant, fetched once per request even when both the
 * layout and the page need it. Null when the API can't be reached.
 */
export const getCurrentMerchant = cache(async (userId: string, merchantId: string) => {
  try {
    return await fetchMerchant(merchantId, await getApiToken(userId, merchantId))
  } catch {
    return null
  }
})
