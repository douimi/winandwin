import { actionUrl } from '../lib/actions'
import { fill, useT } from '../lib/i18n'
import type { GameConfig } from '../types'

/** Reviews the shop would welcome. Shown once the game is over, whatever the result. */
export function Invitations({ config }: { config: GameConfig }) {
  const t = useT().player
  const open: Record<string, string> = t.ctaOpen
  const links = (config.invitations ?? []).flatMap((invitation) => {
    const url = actionUrl(invitation)
    return url ? [{ type: invitation.type, url }] : []
  })
  if (links.length === 0) return null

  return (
    <section class="card invitations">
      <h2>{fill(t.inviteTitle, { shop: config.merchantName })}</h2>
      <p>{t.inviteText}</p>
      {links.map(({ type, url }) => (
        <a key={type} class="button is-quiet" href={url} target="_blank" rel="noopener noreferrer">
          {open[type]}
        </a>
      ))}
    </section>
  )
}
