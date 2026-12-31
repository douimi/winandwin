import type { SupportedLanguage } from './email-text'
import { EMAIL_TEXT, emailLanguage } from './email-text'

const FROM = 'Win & Win <noreply@winandwin.club>'
const SITE = 'https://www.winandwin.club'

interface CouponEmailData {
  to: string
  /** Language of the merchant's game */
  language: string
  playerName: string
  merchantName: string
  prizeName: string
  couponCode: string
  validFrom: Date
  validUntil: Date
  timezone: string
  redemptionConditions?: string[]
}

export async function sendCouponEmail(data: CouponEmailData, resendApiKey: string): Promise<void> {
  const lang = emailLanguage(data.language)
  const t = EMAIL_TEXT[lang]
  const code = escapeHtml(data.couponCode)
  const day = (date: Date) =>
    date.toLocaleDateString(t.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: data.timezone })
  const conditions = data.redemptionConditions ?? []

  const html = layout(
    lang,
    `<p style="margin:0 0 4px;font-size:16px;color:#5A6078;">${escapeHtml(t.wonAt(data.playerName, data.merchantName))}</p>
     <h1 style="margin:0 0 24px;font-size:28px;line-height:1.2;color:#14172B;">${escapeHtml(data.prizeName)}</h1>
     <div style="border:2px dashed #14172B;border-radius:12px;padding:20px;text-align:center;">
       <img src="${SITE}/api/qr/coupon/${encodeURIComponent(data.couponCode)}" alt="" width="180" height="180" style="display:block;margin:0 auto 12px;" />
       <div style="font-size:14px;color:#5A6078;">${t.code}</div>
       <div dir="ltr" style="font-size:28px;font-weight:700;letter-spacing:3px;font-family:monospace;color:#14172B;">${code}</div>
     </div>
     <p style="margin:20px 0 0;font-size:16px;color:#14172B;">${t.show}</p>
     <p style="margin:8px 0 0;font-size:16px;color:#14172B;">${t.valid(day(data.validFrom), day(data.validUntil))}</p>
     ${
       conditions.length > 0
         ? `<p style="margin:20px 0 6px;font-size:16px;font-weight:700;color:#14172B;">${t.conditions}</p>
     <ul style="margin:0;padding-inline-start:20px;font-size:15px;line-height:1.5;color:#14172B;">${conditions.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}</ul>`
         : ''
     }`,
  )
  await send({ to: data.to, subject: t.couponSubject(data.merchantName), html }, resendApiKey)
}

export async function sendPasswordResetEmail(
  data: { to: string; url: string; language: string },
  resendApiKey: string,
): Promise<void> {
  const lang = emailLanguage(data.language)
  const t = EMAIL_TEXT[lang]
  const html = layout(
    lang,
    `<h1 style="margin:0 0 12px;font-size:26px;line-height:1.2;color:#14172B;">${t.resetTitle}</h1>
     <p style="margin:0 0 24px;font-size:16px;line-height:1.5;color:#14172B;">${t.resetBody}</p>
     <a href="${escapeHtml(data.url)}" style="display:inline-block;background:#D11277;color:#ffffff;font-size:16px;font-weight:700;text-decoration:none;padding:14px 24px;border-radius:10px;">${t.resetButton}</a>
     <p style="margin:24px 0 0;font-size:14px;line-height:1.5;color:#5A6078;">${t.resetIgnore}</p>`,
  )
  await send({ to: data.to, subject: t.resetSubject, html }, resendApiKey)
}

async function send(message: { to: string; subject: string; html: string }, resendApiKey: string) {
  if (!resendApiKey) throw new Error('RESEND_API_KEY is not set')
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${resendApiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, ...message }),
  })
  if (!res.ok) throw new Error(`Resend API error ${res.status}: ${await res.text()}`)
}

function layout(lang: SupportedLanguage, content: string): string {
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#F5F6F8;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;"><tr><td align="center">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px;">
      <tr><td style="padding:24px 28px 0;"><img src="${SITE}/logo.png" alt="Win &amp; Win" width="112" height="48" style="display:block;" /></td></tr>
      <tr><td style="padding:24px 28px 32px;">${content}</td></tr>
    </table>
  </td></tr></table>
</body>
</html>`
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
