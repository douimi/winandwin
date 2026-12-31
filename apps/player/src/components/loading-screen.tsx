import { useT } from '../lib/i18n'
import { GiftBox } from './gift-box'

/** Same picture as the one in index.html, which shows before this script has loaded. */
export function LoadingScreen() {
  const t = useT()
  return (
    <main class="loading" role="status">
      <GiftBox color="currentColor" ribbon="var(--ground)" bow="currentColor" />
      <p>{t.player.loading}</p>
    </main>
  )
}
