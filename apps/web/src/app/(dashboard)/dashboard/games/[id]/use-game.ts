import { useCallback, useEffect, useState } from 'react'
import { fetchGame, type GameDetail } from '@/lib/api'

export function useGame(gameId: string) {
  const [game, setGame] = useState<GameDetail | null>(null)
  const [error, setError] = useState<unknown>(null)
  const [attempt, setAttempt] = useState(0)

  // biome-ignore lint/correctness/useExhaustiveDependencies: `attempt` triggers a retry
  useEffect(() => {
    let cancelled = false
    setError(null)
    fetchGame(gameId)
      .then((data) => !cancelled && setGame(data))
      .catch((err) => !cancelled && setError(err))
    return () => {
      cancelled = true
    }
  }, [gameId, attempt])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  return { game, error, reload }
}
