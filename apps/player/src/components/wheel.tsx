import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks'
import { useWheelSpin } from '../hooks/use-wheel-spin'
import type { AtmosphereTheme } from '../lib/atmospheres'
import { readableOn } from '../lib/color'
import { buzz } from '../lib/feel'
import { useT } from '../lib/i18n'
import { buildWheelSegments, findTargetIndex, fitLabel } from '../lib/wheel-segments'
import type { GameProps } from '../types'
import { PrizeList } from './prize-list'

/** Drawing units of the SVG; the disc has a radius of 100 */
const R = 100

const wheelSize = () =>
  Math.round(Math.max(236, Math.min(innerWidth - 32, 400, innerHeight - (innerHeight < 620 ? 268 : 318))))

function wedgePath(from: number, to: number): string {
  const at = (degrees: number) => {
    const a = ((degrees - 90) * Math.PI) / 180
    return `${(R * Math.cos(a)).toFixed(2)} ${(R * Math.sin(a)).toFixed(2)}`
  }
  return `M0 0L${at(from)}A${R} ${R} 0 0 1 ${at(to)}Z`
}

/** Lamps on the rim, in two groups that light up in turn while the wheel spins. */
function Bulbs() {
  return (
    <svg class="bulbs" viewBox="-100 -100 200 200">
      {[0, 1].map((group) => (
        <g key={group}>
          {Array.from({ length: 16 }, (_, i) => (
            <circle key={i} r="1.9" cy="-94.4" transform={`rotate(${i * 22.5 + group * 11.25})`} />
          ))}
        </g>
      ))}
    </svg>
  )
}

interface Props extends GameProps {
  theme: AtmosphereTheme
  shopName: string
  logo?: string
}

export function Wheel({ prizes, theme, spinning, result, onPlay, onDone, shopName, logo }: Props) {
  const t = useT()
  const [size, setSize] = useState(wheelSize)
  const [landed, setLanded] = useState(false)
  const disc = useRef<HTMLDivElement>(null)
  const pointer = useRef<HTMLDivElement>(null)
  const labels = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const onResize = () => setSize(wheelSize())
    addEventListener('resize', onResize)
    return () => removeEventListener('resize', onResize)
  }, [])

  const segments = useMemo(() => buildWheelSegments(prizes, t.player.nextTime), [prizes])
  const step = 360 / segments.length

  const rim = Math.round(size * 0.055)
  const radius = size / 2 - rim
  // Biggest circle that fits between the sides of the wedge, the rim and the hub
  const half = Math.sin(Math.min(step, 178) * (Math.PI / 360))
  const labelRadius = Math.max(radius / (1 + half), radius * 0.59)
  const circle = 2 * Math.min(labelRadius * half, radius - labelRadius)
  const labelInfo = segments.map((s) => fitLabel(s, circle))

  const target = result && spinning ? findTargetIndex(segments, result) : null
  // Anywhere in the middle half of the wedge: a real wheel never stops dead centre
  const offset = useMemo(() => (Math.random() - 0.5) * 0.5, [result])
  const stopAngle = target === null ? null : 360 - (target + 0.5 + offset) * step

  const paint = (angle: number, flick: number) => {
    if (disc.current) disc.current.style.transform = `rotate(${angle}deg)`
    if (pointer.current) pointer.current.style.transform = `rotate(${flick}deg)`
    labels.current.forEach((label, i) => {
      const a = angle + (i + 0.5) * step
      if (label) label.style.transform = `rotate(${a}deg) translateY(${-labelRadius}px) rotate(${-a}deg)`
    })
  }

  const angle = useWheelSpin({
    spinning,
    stopAngle,
    segmentAngle: step,
    paint,
    onLanded: () => {
      setLanded(true)
      buzz(result?.outcome === 'win' ? [30, 50, 80] : 20)
    },
    onDone,
  })

  useLayoutEffect(() => paint(angle.current, 0), [size, segments])

  const won = landed && result?.outcome === 'win'
  const wedgeColor = (i: number) =>
    segments[i]!.isPrize ? theme.wheelColors[i % theme.wheelColors.length]! : theme.wheelLose

  return (
    <>
      <div class="stage">
        <div
          class={`wheel${won ? ' is-won' : ''}${spinning ? ' is-spinning' : ''}`}
          style={{ width: size, height: size, '--rim-width': `${rim}px` }}
          onClick={onPlay}
          dir="ltr"
          aria-hidden="true"
        >
          <Bulbs />
          <div class="wheel-disc" ref={disc}>
            <svg viewBox="-100 -100 200 200">
              {segments.map((s, i) => (
                <path
                  key={s.id}
                  d={wedgePath(i * step, (i + 1) * step)}
                  fill={wedgeColor(i)}
                  class={i === target ? 'wedge is-target' : 'wedge'}
                />
              ))}
              <circle r="95" class="wheel-edge" />
              {segments.map((s, i) => (
                <circle key={s.id} r="3.2" cy={-R + 1} transform={`rotate(${i * step})`} class="peg" />
              ))}
            </svg>
          </div>
          {segments.map((s, i) => {
            const label = labelInfo[i]!
            return (
              <div key={s.id} class="wheel-label-spot" ref={(el) => { labels.current[i] = el }}>
                <div
                  class={i === target ? 'wheel-label is-target' : 'wheel-label'}
                  style={{ color: readableOn(wedgeColor(i)), fontSize: label.fontSize, width: circle }}
                >
                  {s.isPrize && <span style={{ fontSize: label.emojiSize }}>{s.emoji || '🎁'}</span>}
                  {label.lines.map((line) => <b key={line} dir="auto">{line}</b>)}
                </div>
              </div>
            )
          })}
          <div class="wheel-hub">
            {logo ? <img src={logo} alt="" /> : <span>{shopName.charAt(0).toUpperCase()}</span>}
          </div>
          <div class="wheel-pointer" ref={pointer}>
            <svg viewBox="0 0 40 52">
              <path d="M6 5h28a4 4 0 0 1 3.7 5.5L23.2 47a3.5 3.5 0 0 1-6.4 0L2.3 10.5A4 4 0 0 1 6 5Z" />
            </svg>
          </div>
        </div>
      </div>
      <button class="button button-play" type="button" onClick={onPlay} disabled={spinning}>
        {spinning ? t.player.spinning : t.player.spin}
      </button>
      {labelInfo.some((label) => !label.complete) && <PrizeList prizes={prizes} title={t.player.prizes} />}
    </>
  )
}
