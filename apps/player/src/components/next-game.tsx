import { useEffect, useState } from 'preact/hooks'
import { formatMoment, useT } from '../lib/i18n'

const pad = (n: number) => String(n).padStart(2, '0')

/** When the customer can play again: the day in words, with a live countdown. */
export function NextGame({ at }: { at: number }) {
  const t = useT().player
  const [now, setNow] = useState(Date.now)
  const seconds = Math.max(0, Math.round((at - now) / 1000))

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  if (seconds === 0) {
    return (
      <section class="card next-game">
        <h2>{t.canPlayNow}</h2>
        <button class="button" type="button" onClick={() => window.location.reload()}>{t.playNow}</button>
      </section>
    )
  }
  return (
    <section class="card next-game">
      <h2>{t.nextGame}</h2>
      <p class="next-game-date">{formatMoment(at)}</p>
      <p class="countdown" dir="ltr" aria-hidden="true">
        {[Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(pad).join(':')}
      </p>
    </section>
  )
}
