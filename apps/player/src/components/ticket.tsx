import { useState } from 'preact/hooks'
import { fill, formatDay, formatMoment, useT } from '../lib/i18n'
import type { SpinResult } from '../types'
import { QrCode } from './qr-code'

interface Props {
  shopName: string
  prize?: SpinResult['prize']
  /** Absent until the winner has given an email */
  coupon?: SpinResult['coupon']
}

/** The prize, on paper: name on top, code on the stub. */
export function Ticket({ shopName, prize, coupon }: Props) {
  const t = useT().player
  const conditions = coupon?.redemptionConditions?.length ? coupon.redemptionConditions : prize?.redemptionConditions

  return (
    <article class="ticket">
      <div class="ticket-top">
        <span class="ticket-emoji" aria-hidden="true">{prize?.emoji || '🎁'}</span>
        <div>
          <p class="ticket-shop">{shopName}</p>
          <h2><bdi>{prize?.name ?? (coupon ? t.yourCoupon : t.yourPrize)}</bdi></h2>
          {prize?.description && <p class="ticket-text"><bdi>{prize.description}</bdi></p>}
        </div>
      </div>
      <div class={coupon ? 'ticket-stub is-printed' : 'ticket-stub'} key={coupon ? 'code' : 'blank'}>
        {coupon ? <Stub coupon={coupon} /> : <p class="ticket-blank">{t.codeSoon}</p>}
        {!!conditions?.length && (
          <div class="ticket-conditions">
            <h3>{t.redemptionConditions}</h3>
            <ul>{conditions.map((condition) => <li key={condition}><bdi>{condition}</bdi></li>)}</ul>
          </div>
        )}
      </div>
    </article>
  )
}

function Stub({ coupon }: { coupon: NonNullable<SpinResult['coupon']> }) {
  const t = useT().player
  const [copied, setCopied] = useState(false)
  const startsAt = new Date(coupon.validFrom).getTime()

  async function copy() {
    try {
      await navigator.clipboard.writeText(coupon.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* the code can still be selected by hand */ }
  }

  return (
    <>
      <div class="ticket-code">
        <div>
          <p class="ticket-label">{t.couponCode}</p>
          <p class="code" dir="ltr">{coupon.code}</p>
          <button class="copy" type="button" onClick={copy}>{copied ? t.copied : t.copyCode}</button>
        </div>
        <figure>
          <QrCode value={`https://winandwin.club/validate/${coupon.code}`} label={t.scanToValidate} />
          <figcaption>{t.scanToValidate}</figcaption>
        </figure>
      </div>
      {startsAt > Date.now() && (
        <p class="ticket-notice">{fill(t.notYet, { date: formatMoment(startsAt) })}</p>
      )}
      <p class="ticket-text">
        {fill(t.validRange, { from: formatDay(coupon.validFrom), until: formatDay(coupon.validUntil) })}
      </p>
      <p class="ticket-staff">{t.showToStaff}</p>
    </>
  )
}
