/**
 * Short-lived signed token that lets a signed-in merchant call the API.
 * Issued by the web app (which knows the session), verified by the Worker.
 * Both sides share the ADMIN_API_KEY secret; the token never contains it.
 */
export interface MerchantTokenClaims {
  /** Signed-in user */
  uid: string
  /** Their merchant; null only while the account is being set up */
  mid: string | null
  /** Expiry, in seconds since epoch */
  exp: number
}

export const MERCHANT_TOKEN_TTL_SECONDS = 15 * 60

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(text: string) {
  const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'))
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function hmacKey(secret: string, usage: 'sign' | 'verify') {
  // The prefix keeps this key distinct from any other use of the same secret
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(`merchant-token:v1:${secret}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    [usage],
  )
}

export async function signMerchantToken(
  claims: { uid: string; mid: string | null },
  secret: string,
): Promise<string> {
  if (!secret) throw new Error('Missing secret to sign merchant tokens')
  const exp = Math.floor(Date.now() / 1000) + MERCHANT_TOKEN_TTL_SECONDS
  const payload = toBase64Url(new TextEncoder().encode(JSON.stringify({ ...claims, exp })))
  const signature = await crypto.subtle.sign(
    'HMAC',
    await hmacKey(secret, 'sign'),
    new TextEncoder().encode(payload),
  )
  return `${payload}.${toBase64Url(new Uint8Array(signature))}`
}

export async function verifyMerchantToken(
  token: string,
  secret: string,
): Promise<MerchantTokenClaims | null> {
  try {
    const [payload, signature, extra] = token.split('.')
    if (!secret || !payload || !signature || extra !== undefined) return null
    const valid = await crypto.subtle.verify(
      'HMAC',
      await hmacKey(secret, 'verify'),
      fromBase64Url(signature),
      new TextEncoder().encode(payload),
    )
    if (!valid) return null
    const claims = JSON.parse(
      new TextDecoder().decode(fromBase64Url(payload)),
    ) as MerchantTokenClaims
    if (!claims.uid || !(claims.exp > Date.now() / 1000)) return null
    return claims
  } catch {
    return null
  }
}
