import type { ComponentChildren } from 'preact'
import { useT } from '../lib/i18n'

export function Page({ children, class: name = '' }: { children: ComponentChildren; class?: string }) {
  const t = useT()
  return (
    <main class={`page ${name}`}>
      <div class="column">{children}</div>
      <p class="powered">{t.player.poweredBy}</p>
    </main>
  )
}
