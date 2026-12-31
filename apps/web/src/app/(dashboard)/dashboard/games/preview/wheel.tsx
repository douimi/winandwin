import { useState } from 'react'
import { buildWheelSegments, fitLabel, readableOn } from '../../settings/player-preview/atmospheres'
import { titleFont } from '../../settings/player-preview/player-ui'
import { outlineOf } from './outline'
import type { GameVisualProps } from './phone-preview'

// Same drawing as apps/player/src/components/wheel.tsx, in the preview's 350 px screen
const SIZE = 318
const RIM = 17
const RADIUS = SIZE / 2 - RIM
const SPIN = 'transform 2400ms cubic-bezier(0.15, 0.8, 0.2, 1)'

function wedgePath(from: number, to: number): string {
  const at = (degrees: number) => {
    const angle = ((degrees - 90) * Math.PI) / 180
    return `${(100 * Math.cos(angle)).toFixed(2)} ${(100 * Math.sin(angle)).toFixed(2)}`
  }
  return `M0 0L${at(from)}A100 100 0 0 1 ${at(to)}Z`
}

export function WheelVisual({ prizes, outcome, playing, look, shopName, texts }: GameVisualProps) {
  const { theme } = look
  const [turn, setTurn] = useState(0)
  const [wasPlaying, setWasPlaying] = useState(false)

  const segments = buildWheelSegments(prizes, texts.nextTime)
  const step = 360 / segments.length

  if (playing !== wasPlaying) {
    setWasPlaying(playing)
    if (playing) {
      const target = outcome ?? segments.length - 1
      setTurn(Math.ceil(turn / 360) * 360 + 5 * 360 - (target + 0.5) * step)
    }
  }

  // The biggest circle that fits between the sides of a wedge, the rim and the hub
  const half = Math.sin(Math.min(step, 178) * (Math.PI / 360))
  const labelRadius = Math.max(RADIUS / (1 + half), RADIUS * 0.59)
  const circle = 2 * Math.min(labelRadius * half, RADIUS - labelRadius)
  const color = (i: number) =>
    (segments[i]?.isPrize ? theme.wheelColors[i % theme.wheelColors.length] : undefined) ?? theme.wheelLose

  return (
    <div className="relative rounded-full" style={{ width: SIZE, height: SIZE, background: theme.wheelBorder }}>
      <svg viewBox="-100 -100 200 200" className="absolute inset-0" fill={theme.wheelText}>
        {Array.from({ length: 32 }, (_, i) => (
          <circle key={`bulb-${i * 11.25}`} r="1.9" cy="-94.4" transform={`rotate(${i * 11.25})`} />
        ))}
      </svg>
      <svg
        viewBox="-100 -100 200 200"
        className="absolute overflow-visible"
        style={{ inset: RIM, transform: `rotate(${turn}deg)`, transition: SPIN }}
      >
        {segments.map((segment, i) => (
          <path
            key={segment.id}
            d={wedgePath(i * step, (i + 1) * step)}
            fill={color(i)}
            stroke={theme.wheelBorder}
            strokeWidth="1.4"
          />
        ))}
        <circle r="95" fill="none" stroke="#000" strokeOpacity="0.13" strokeWidth="10" />
        {segments.map((segment, i) => (
          <circle key={segment.id} r="3.2" cy="-99" transform={`rotate(${i * step})`} fill={theme.wheelText} />
        ))}
      </svg>

      {segments.map((segment, i) => {
        const label = fitLabel(segment, circle)
        const angle = turn + (i + 0.5) * step
        return (
          <div
            key={segment.id}
            className="absolute left-1/2 top-1/2 size-0"
            // Turned back by the same angle: names stay upright while the wheel spins
            style={{
              transform: `rotate(${angle}deg) translateY(${-labelRadius}px) rotate(${-angle}deg)`,
              transition: SPIN,
            }}
          >
            <div
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center font-bold leading-[1.12]"
              style={{ color: readableOn(color(i)), fontSize: label.fontSize, width: circle }}
            >
              {segment.isPrize && <span style={{ fontSize: label.emojiSize }}>{segment.emoji}</span>}
              {label.lines.map((line) => (
                <span key={line} className="whitespace-nowrap">
                  {line}
                </span>
              ))}
            </div>
          </div>
        )
      })}

      <span
        className="absolute inset-0 m-auto flex size-[17%] items-center justify-center overflow-hidden rounded-full border-4 text-2xl leading-none"
        style={{
          ...titleFont(theme),
          borderColor: theme.wheelBorder,
          background: theme.wheelCenter,
          color: readableOn(theme.wheelCenter),
        }}
      >
        {look.logoUrl ? (
          <img src={look.logoUrl} alt="" className="size-full object-cover" />
        ) : (
          shopName.charAt(0).toUpperCase()
        )}
      </span>
      <svg viewBox="0 0 40 52" className="absolute left-1/2 w-11 -translate-x-1/2" style={{ top: -RIM * 0.95 }}>
        <path
          d="M6 5h28a4 4 0 0 1 3.7 5.5L23.2 47a3.5 3.5 0 0 1-6.4 0L2.3 10.5A4 4 0 0 1 6 5Z"
          fill={theme.buttonBg}
          stroke={outlineOf(theme)}
          strokeWidth="3"
        />
      </svg>
    </div>
  )
}
