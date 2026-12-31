import { useEffect, useRef } from 'preact/hooks'
import { prefersReducedMotion } from '../lib/feel'

const PIECES = 84
const DURATION = 2600

/** One burst of paper, drawn on a canvas that is removed from the frame loop as soon as it is over. */
export function Confetti({ colors }: { colors: string[] }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || prefersReducedMotion()) return
    const ratio = Math.min(devicePixelRatio, 2)
    const { innerWidth: width, innerHeight: height } = window
    canvas.width = width * ratio
    canvas.height = height * ratio
    ctx.scale(ratio, ratio)

    const pieces = Array.from({ length: PIECES }, (_, i) => {
      const side = i % 2 ? 1 : -1
      return {
        x: width / 2 + side * Math.min(width / 2, 220),
        y: height * 0.42,
        vx: -side * (60 + Math.random() * 320) * (Math.random() < 0.25 ? -0.4 : 1),
        vy: -(420 + Math.random() * 520),
        w: 6 + Math.random() * 7,
        h: 9 + Math.random() * 9,
        turn: Math.random() * 6,
        spin: 4 + Math.random() * 9,
        color: colors[i % colors.length]!,
      }
    })

    let frame = 0
    const start = performance.now()
    let previous = start
    const draw = (now: number) => {
      const dt = Math.min(50, now - previous) / 1000
      previous = now
      ctx.clearRect(0, 0, width, height)
      if (now - start > DURATION) return
      ctx.globalAlpha = Math.min(1, (DURATION - (now - start)) / 500)
      for (const p of pieces) {
        p.vy += 980 * dt
        // Paper falls slowly
        p.vy = Math.min(p.vy, 260)
        p.vx *= 1 - 0.9 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.turn += p.spin * dt
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.turn * 0.6)
        ctx.scale(1, Math.cos(p.turn))
        ctx.fillStyle = p.color
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        ctx.restore()
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [])

  return <canvas ref={ref} class="confetti" aria-hidden="true" />
}
