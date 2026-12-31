'use client'

import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from 'react'
import type LiveGame from './live-game'

type Live = typeof LiveGame

/** Shows the still picture of the game, then loads the playable one as the visitor gets near. */
export function LazyGame({ children, ...props }: ComponentProps<Live> & { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null)
  const [Game, setGame] = useState<Live | null>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        import('./live-game').then((module) => setGame(() => module.default))
      },
      { rootMargin: '600px' },
    )
    if (frame.current) observer.observe(frame.current)
    return () => observer.disconnect()
  }, [])

  return <div ref={frame}>{Game ? <Game {...props} /> : children}</div>
}
