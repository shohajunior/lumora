export type Segment = { text: string; mark: boolean }

export function splitHighlights(text: string, highlights: readonly string[] | undefined): Segment[] {
  const ranges: Array<[number, number]> = []
  for (const h of highlights ?? []) {
    if (!h) continue
    const start = text.indexOf(h)
    if (start >= 0) ranges.push([start, start + h.length])
  }
  ranges.sort((a, b) => a[0] - b[0])

  const merged: Array<[number, number]> = []
  for (const [start, end] of ranges) {
    const last = merged[merged.length - 1]
    if (last && start <= last[1]) last[1] = Math.max(last[1], end)
    else merged.push([start, end])
  }

  const out: Segment[] = []
  let pos = 0
  for (const [start, end] of merged) {
    if (start > pos) out.push({ text: text.slice(pos, start), mark: false })
    out.push({ text: text.slice(start, end), mark: true })
    pos = end
  }
  if (pos < text.length) out.push({ text: text.slice(pos), mark: false })
  return out.length ? out : [{ text, mark: false }]
}
