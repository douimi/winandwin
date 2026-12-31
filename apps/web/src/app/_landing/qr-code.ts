import QRCode from 'qrcode'

/** One SVG path for the dark modules, on a square of `size` units. */
export function qrPath(text: string) {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' })
  let path = ''
  for (let row = 0; row < modules.size; row++) {
    for (let col = 0; col < modules.size; col++) {
      const start = col
      while (col < modules.size && modules.get(row, col)) col++
      if (col > start) path += `M${start} ${row}h${col - start}v1h-${col - start}z`
    }
  }
  return { path, size: modules.size }
}
