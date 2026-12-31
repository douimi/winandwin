import type { GameProps } from '../types'

export function PrizeList({ prizes, title }: { prizes: GameProps['prizes']; title: string }) {
  return (
    <section class="prizes">
      <h2>{title}</h2>
      <ul>
        {prizes.map((prize) => (
          <li key={prize.id}>
            <span aria-hidden="true">{prize.emoji || '🎁'}</span>
            <bdi>{prize.name}</bdi>
          </li>
        ))}
      </ul>
    </section>
  )
}
