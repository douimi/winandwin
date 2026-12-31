import 'server-only'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787'

/** The API Worker holds the email key, so it sends the message. */
export async function sendPasswordResetEmail(to: string, url: string, language?: string | null) {
  const res = await fetch(`${API_BASE}/api/v1/admin/emails/password-reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-key': process.env.ADMIN_API_KEY || '' },
    body: JSON.stringify({ to, url, language: language === 'en' ? 'en' : 'fr' }),
  })
  // Logged only: telling the visitor would reveal that the account exists
  if (!res.ok) console.error('[Password reset] Email not sent:', res.status, await res.text())
}
