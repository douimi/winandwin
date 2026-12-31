import { signMerchantToken } from '@winandwin/shared/merchant-token'

/** Server only: mint the token that authorises API calls for this user's merchant. */
export function createApiToken(uid: string, mid: string | null): Promise<string> {
  return signMerchantToken({ uid, mid }, process.env.ADMIN_API_KEY || '')
}
