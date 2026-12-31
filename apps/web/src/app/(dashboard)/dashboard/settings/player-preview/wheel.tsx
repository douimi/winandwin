'use client'

import { useState } from 'react'
import { buildWheelSegments, fitLabel, readableOn } from './atmospheres'
import { PlayerButton, outlineOf, playerTexts, titleFont } from './player-ui'
import type { PlayerLook } from './types'

const SIZE = 350
const RIM = 19
const RADIUS = SIZE / 2 - RIM
const SPIN = 'transform 2600ms cubic-bezier(0.15, 0.85, 0.25, 1)'

function wedgePath(from: number, to: number): string {
  const at = (degrees: number) => {
    const angle = ((degrees - 90) * Math.PI) / 180
    return `${(100 * Math.cos(angle)).toFixed(2)} ${(100 * Math.sin(angle)).toFixed(2)}`
  }
  return `M0 0L${at(from)}A100 100 0 0 1 ${at(to)}Z`
}

/** The shop's own wheel, with its prizes. The button spins it, for the pleasure of seeing it. */
export function PreviewWheel({ look }: { look: PlayerLook }) {
  const { theme, game } = look
  const t = playerTexts(look)
  const [turn, setTurn] = useState(0)
  const segments = buildWheelSegments(game.prizes, t.nextTime)
  const step = 360 / segments.length

  // Same geometry as the player: the biggest circle that fits in a wedge
  const half = Math.sin(Math.min(step, 178) * (Math.PI / 360))
  const labelRadius = RADIUS / (1 + half)
  const circle = Math.min(2 * labelRadius * half, RADIUS * 0.92)
  const color = (i: number) =>
    (segments[i]?.isPrize ? theme.wheelColors[i % theme.wheelColors.length] : undefined) ?? theme.wheelLose

  return (
    <>
      <div className="flex flex-1 items-center">
        <div className="relative rounded-full" style={{ width: SIZE, height: SIZE, background: theme.wheelBorder }}>
          <svg viewBox="-100 -100 200 200" className="absolute inset-0" fill={theme.wheelText}>
            {Array.from({ length: 32 }, (_, i) => (
              <circle key={i} r="1.9" cy="-94.4" transform={`rotate(${i * 11.25})`} />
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
                style={{
                  transform: `rotate(${angle}deg) translateY(${-labelRadius}px) rotate(${-angle}deg)`,
                  transition: SPIN,
                }}
              >
                <div
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center font-bold leading-[1.12]"
                  style={{ color: readableOn(color(i)), fontSize: label.fontSize, width: circle }}
                >
                  {segment.isPrize && <span style={{ fontSize: label.emojiSize }}>{segment.emoji || '🎁'}</span>}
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
            className="absolute inset-0 m-auto flex size-[17%] items-center justify-center overflow-hidden rounded-full border-4 text-2xl text-[#171321]"
            style={{ ...titleFont(theme), borderColor: theme.wheelBorder, background: theme.wheelCenter }}
          >
            {look.logoUrl ? (
              <img src={look.logoUrl} alt="" className="size-full object-cover" />
            ) : (
              look.merchantName.charAt(0).toUpperCase()
            )}
          </span>
          <svg viewBox="0 0 40 52" className="absolute left-1/2 w-11 -translate-x-1/2" style={{ top: -RIM }}>
            <path
              d="M6 5h28a4 4 0 0 1 3.7 5.5L23.2 47a3.5 3.5 0 0 1-6.4 0L2.3 10.5A4 4 0 0 1 6 5Z"
              fill={theme.buttonBg}
              stroke={outlineOf(theme)}
              strokeWidth="3"
            />
          </svg>
        </div>
      </div>
      <PlayerButton theme={theme} onClick={() => setTurn(turn + 1080 + Math.round(Math.random() * 360))}>
        {t.spin}
      </PlayerButton>
    </>
  )
}
