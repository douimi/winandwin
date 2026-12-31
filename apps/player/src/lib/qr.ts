/**
 * Minimal QR encoder for short links: byte mode, error correction L, versions
 * 1 to 5 (106 characters), fixed mask 0. Enough for a coupon link, and it
 * spares a call to an outside image service.
 */
const DATA_BYTES = [19, 34, 55, 80, 108]
const ECC_BYTES = [7, 10, 15, 20, 26]
/** Format bits for level L with mask 0 */
const FORMAT = 0b111011111000100

function gfMultiply(a: number, b: number): number {
  let product = 0
  for (let i = 7; i >= 0; i--) {
    product = (product << 1) ^ ((product >> 7) * 0x11d)
    product ^= ((b >> i) & 1) * a
  }
  return product & 255
}

function errorCorrection(data: number[], length: number): number[] {
  const divisor = [...Array<number>(length - 1).fill(0), 1]
  let root = 1
  for (let i = 0; i < length; i++) {
    for (let j = 0; j < length; j++) {
      divisor[j] = gfMultiply(divisor[j]!, root) ^ (divisor[j + 1] ?? 0)
    }
    root = gfMultiply(root, 2)
  }
  const rest = Array<number>(length).fill(0)
  for (const byte of data) {
    const factor = byte ^ rest.shift()!
    rest.push(0)
    divisor.forEach((d, i) => { rest[i]! ^= gfMultiply(d, factor) })
  }
  return rest
}

function codewords(text: string, version: number): number[] {
  const bytes = [...new TextEncoder().encode(text)]
  const capacity = DATA_BYTES[version - 1]!
  const bits = `0100${bytes.length.toString(2).padStart(8, '0')}${bytes.map((b) => b.toString(2).padStart(8, '0')).join('')}0000`
  const data = bits.slice(0, capacity * 8).match(/.{1,8}/g)!.map((b) => Number.parseInt(b.padEnd(8, '0'), 2))
  for (let pad = 0xec; data.length < capacity; pad ^= 0xec ^ 0x11) data.push(pad)
  return [...data, ...errorCorrection(data, ECC_BYTES[version - 1]!)]
}

/** Rows of modules, true = dark. Null when the text is too long. */
export function qrMatrix(text: string): boolean[][] | null {
  const length = new TextEncoder().encode(text).length
  const version = DATA_BYTES.findIndex((capacity) => length + 2 <= capacity) + 1
  if (!version) return null

  const size = version * 4 + 17
  const grid: (boolean | undefined)[][] = Array.from({ length: size }, () => Array(size).fill(undefined))
  const set = (x: number, y: number, dark: boolean) => {
    if (x >= 0 && y >= 0 && x < size && y < size) grid[y]![x] = dark
  }
  const rings = (cx: number, cy: number, radius: number, isDark: (ring: number) => boolean) => {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) set(cx + dx, cy + dy, isDark(Math.max(Math.abs(dx), Math.abs(dy))))
    }
  }

  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0)
    set(i, 6, i % 2 === 0)
  }
  for (const [x, y] of [[3, 3], [size - 4, 3], [3, size - 4]] as const) rings(x, y, 4, (r) => r !== 2 && r !== 4)
  if (version > 1) rings(size - 7, size - 7, 2, (r) => r !== 1)

  for (let i = 0; i < 15; i++) {
    const dark = ((FORMAT >> i) & 1) === 1
    set(8, i < 6 ? i : i < 8 ? i + 1 : size - 15 + i, dark)
    set(i < 8 ? size - 1 - i : i < 9 ? 15 - i : 14 - i, 8, dark)
  }
  set(8, size - 8, true)

  const bits = codewords(text, version).map((b) => b.toString(2).padStart(8, '0')).join('')
  let next = 0
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right = 5
    const upward = ((right + 1) & 2) === 0
    for (let step = 0; step < size; step++) {
      const y = upward ? size - 1 - step : step
      for (const x of [right, right - 1]) {
        if (grid[y]![x] === undefined) grid[y]![x] = (bits[next++] === '1') !== ((x + y) % 2 === 0)
      }
    }
  }
  return grid as boolean[][]
}
