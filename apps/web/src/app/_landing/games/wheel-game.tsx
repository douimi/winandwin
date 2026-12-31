'use client'

import { useRef, useState } from 'react'
import type { Prize } from '../trades'
import { animate, beforeCoupon } from './coupon'
import { WEDGE_ANGLE, WheelArt, WheelPointer } from './wheel-art'

/** Spins to one of the prizes (the demo always wins) and reports it. */
export function useWheel(prizes: Prize[], onWin: (prize: Prize) => void) {
  const wheel = useRef<HTMLDivElement>(null)
  const angle = useRef(0)
  const last = useRef(-1)
  const [spinning, setSpinning] = useState(false)

  async function spin() {
    if (spinning) return
    setSpinning(true)
    let index = Math.floor(Math.random() * prizes.length)
    if (index === last.current) index = (index + 1) % prizes.length
    last.current = index

    const from = angle.current
    const drift = (Math.random() - 0.5) * WEDGE_ANGLE * 0.6
    const stop = 360 - (index + 0.5) * WEDGE_ANGLE + drift
    const to = from - (from % 360) + 360 * 6 + stop
    angle.current = to
    if (wheel.current) wheel.current.style.transform = `rotate(${to}deg)`
    await animate(
      wheel.current,
      [{ transform: `rotate(${from}deg)` }, { transform: `rotate(${to}deg)` }],
      { duration: 3600, easing: 'cubic-bezier(0.12, 0.75, 0.1, 1)' },
    )
    await beforeCoupon()
    setSpinning(false)
    onWin(prizes[index]!)
  }

  return { wheel, spin, spinning }
}

export function Wheel({
  prizes,
  retry,
  wheel,
  className,
}: { prizes: Prize[]; retry: string; wheel?: React.Ref<HTMLDivElement>; className: string }) {
  return (
    <div className={`relative ${className}`}>
      <WheelPointer />
      <div ref={wheel} className="size-full will-change-transform">
        <WheelArt prizes={prizes} retry={retry} />
      </div>
    </div>
  )
}
