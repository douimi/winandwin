import { useEffect, useRef } from 'preact/hooks'
import { buzz, prefersReducedMotion } from '../lib/feel'

/** Degrees per second at full speed */
const TOP_SPEED = 860
const WIND_UP_MS = 240
const HOLD_MS = 950

interface Options {
  spinning: boolean
  /** Where the wheel must stop, in degrees; null until the server has answered */
  stopAngle: number | null
  segmentAngle: number
  /** Paint the wheel at `angle`, with the pointer pushed by `flick` degrees */
  paint: (angle: number, flick: number) => void
  onLanded: () => void
  onDone: () => void
}

/**
 * Drives the wheel: it winds up and turns as soon as the button is pressed,
 * then slows down for real once the result is known. Deceleration is cubic and
 * starts at the current speed, so there is no visible change of gear.
 */
export function useWheelSpin(options: Options) {
  const latest = useRef(options)
  latest.current = options
  const angle = useRef(0)

  useEffect(() => {
    if (!options.spinning) return
    let frame = 0
    let timer = 0
    const start = performance.now()
    let previous = start
    let speed = 0
    let flick = 0
    let lastTick = start
    let braking: { from: number; distance: number; at: number; duration: number } | null = null

    const land = () => {
      latest.current.paint(angle.current, 0)
      latest.current.onLanded()
      timer = window.setTimeout(() => latest.current.onDone(), HOLD_MS)
    }

    const tick = (now: number) => {
      const { stopAngle, segmentAngle, paint } = latest.current
      const dt = Math.min(64, now - previous) / 1000
      previous = now
      const before = angle.current

      if (braking) {
        const p = Math.min(1, (now - braking.at) / braking.duration)
        angle.current = braking.from + braking.distance * (1 - (1 - p) ** 3)
        if (p === 1) return land()
      } else if (now - start < WIND_UP_MS) {
        angle.current -= 60 * dt * (1 - (now - start) / WIND_UP_MS)
      } else {
        speed = Math.min(TOP_SPEED, speed + 2100 * dt)
        angle.current += speed * dt
        if (stopAngle !== null && speed === TOP_SPEED) {
          const rest = (((stopAngle - angle.current) % 360) + 360) % 360
          const distance = 1080 + rest
          braking = { from: angle.current, distance, at: now, duration: (3000 * distance) / TOP_SPEED }
        }
      }

      // A peg passes the pointer: it flicks, and the phone ticks
      if (Math.floor(angle.current / segmentAngle) > Math.floor(before / segmentAngle)) {
        flick = -24
        if (now - lastTick > 70) {
          buzz(8)
          lastTick = now
        }
      }
      flick *= Math.exp(-dt * 13)
      paint(angle.current, flick)
      frame = requestAnimationFrame(tick)
    }

    const waitForResult = () => {
      const { stopAngle } = latest.current
      if (stopAngle === null) {
        frame = requestAnimationFrame(waitForResult)
        return
      }
      angle.current = stopAngle
      land()
    }

    frame = requestAnimationFrame(prefersReducedMotion() ? waitForResult : tick)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }, [options.spinning])

  return angle
}
