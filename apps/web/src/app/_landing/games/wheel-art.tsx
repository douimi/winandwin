import type { Prize } from '../trades'

const WEDGES = [
  'fill-amber',
  'fill-coral',
  'fill-ribbon',
  'fill-primary',
  'fill-azure',
  'fill-card',
]
const LIGHT_TEXT = 3 // the raspberry wedge takes white text
export const WEDGE_ANGLE = 360 / WEDGES.length

function twoLines(name: string): [string, string] {
  const words = name.split(' ')
  if (words.length === 1) return [name, '']
  const half = Math.ceil(words.length / 2)
  return [words.slice(0, half).join(' '), words.slice(half).join(' ')]
}

/** Five prizes and one "try again" wedge, the first one centred on 30 degrees. */
export function WheelArt({ prizes, retry }: { prizes: Prize[]; retry: string }) {
  const segments = [...prizes, { emoji: '🍀', name: retry }]
  return (
    <svg viewBox="0 0 320 320" className="block size-full" aria-hidden="true">
      <circle cx="160" cy="160" r="158" className="fill-foreground" />
      {segments.map((segment, i) => {
        const [first, second] = twoLines(segment.name)
        return (
          <g key={segment.name} transform={`rotate(${i * WEDGE_ANGLE} 160 160)`}>
            <path d="M160 160 L160 12 A148 148 0 0 1 288.17 86 Z" className={`${WEDGES[i]} stroke-foreground`} strokeWidth="2" />
            <g
              transform={`rotate(${WEDGE_ANGLE / 2} 160 160)`}
              textAnchor="middle"
              className={`${i === LIGHT_TEXT ? 'fill-white' : 'fill-foreground'} font-sans text-[16px] font-semibold`}
            >
              <text x="160" y="44" className="text-[26px]">
                {segment.emoji}
              </text>
              <text x="160" y="67">
                {first}
              </text>
              <text x="160" y="85">
                {second}
              </text>
            </g>
          </g>
        )
      })}
      <circle cx="160" cy="160" r="26" className="fill-card stroke-foreground" strokeWidth="8" />
    </svg>
  )
}

/** Fixed pointer, drawn over the top edge of the wheel. */
export function WheelPointer() {
  return (
    <svg viewBox="0 0 32 38" className="absolute -top-3 left-1/2 z-10 h-[38px] w-8 -translate-x-1/2" aria-hidden="true">
      <path d="M16 36 3 12a13 13 0 1 1 26 0Z" className="fill-raspberry stroke-foreground" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  )
}
