type Cell = string | number | null | undefined

function escapeCell(value: Cell) {
  const text = String(value ?? '')
  // Names are typed by customers: a leading =, +, - or @ would run as a formula in Excel
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
  return `"${safe.replace(/"/g, '""')}"`
}

export function downloadCsv(name: string, header: string[], rows: Cell[][]) {
  const lines = [header, ...rows].map((row) => row.map(escapeCell).join(','))
  // The BOM makes Excel read accents correctly
  const blob = new Blob([`\ufeff${lines.join('\n')}`], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

/** Reads every page of a list (100 rows at a time, 50,000 rows at most). */
export async function fetchAllPages<T>(
  load: (page: number, pageSize: number) => Promise<{ data: T[]; pagination: { totalPages: number } }>,
): Promise<T[]> {
  const all: T[] = []
  for (let page = 1; page <= 500; page++) {
    const result = await load(page, 100)
    all.push(...result.data)
    if (page >= result.pagination.totalPages || result.data.length === 0) break
  }
  return all
}
