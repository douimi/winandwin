import { qrMatrix } from '../lib/qr'

/** Drawn on the phone, sharp at any size, with the quiet zone scanners need. */
export function QrCode({ value, label }: { value: string; label: string }) {
  const rows = qrMatrix(value)
  if (!rows) return null
  const size = rows.length + 8
  const path = rows
    .flatMap((row, y) => row.map((dark, x) => (dark ? `M${x + 4} ${y + 4}h1v1h-1z` : '')))
    .join('')
  return (
    <svg class="qr" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} shape-rendering="crispEdges">
      <path d={`M0 0h${size}v${size}H0z`} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  )
}
