'use client'

import { useEffect, useState } from 'react'
import { fetchGame, fetchGames } from '@/lib/api'
import type { PreviewGame } from './types'

const EXAMPLE: PreviewGame = {
  type: 'wheel',
  name: '',
  prizes: [
    { id: 'a', name: '-10 %', emoji: '🎟️' },
    { id: 'b', name: 'Surprise', emoji: '🎁' },
    { id: 'c', name: '-20 %', emoji: '🎟️' },
  ],
}

/** The game behind the merchant's main link, or an example wheel while there is none. */
export function useMainGame(merchantId: string): PreviewGame {
  const [game, setGame] = useState(EXAMPLE)

  useEffect(() => {
    if (!merchantId) return
    let cancelled = false
    async function load() {
      const games = await fetchGames(merchantId)
      const main = games.find((g) => g.isMain) ?? games[0]
      if (!main) return
      const detail = await fetchGame(main.id)
      if (!cancelled && detail.prizes.length > 0) setGame(detail)
    }
    load().catch(() => {
      // The example stays: the preview is not worth an error message
    })
    return () => {
      cancelled = true
    }
  }, [merchantId])

  return game
}
