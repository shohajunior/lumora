export type BurstRow = {
  id: string
  rating: number
  ipHash: string
  transcript: string
  createdAt: Date
  quarantined: boolean
}

export type BurstReason = 'burst_volume' | 'burst_same_network' | 'burst_similar_text'

const WINDOW_MS = 2 * 3600_000
const HISTORY_WINDOWS = 14 * 12 
const MIN_VOLUME = 3
const VOLUME_FACTOR = 3
const SAME_NETWORK_MIN = 4 
const SIMILARITY_MIN = 0.6
const SIMILAR_PEERS_MIN = 2

function trigrams(text: string): Set<string> {
  const normalized = text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
  const grams = new Set<string>()
  if (!normalized) return grams
  const padded = `  ${normalized}  `
  for (let i = 0; i + 3 <= padded.length; i++) grams.add(padded.slice(i, i + 3))
  return grams
}

export function trigramSimilarity(a: string, b: string): number {
  const ga = trigrams(a)
  const gb = trigrams(b)
  if (!ga.size || !gb.size) return 0
  let shared = 0
  for (const g of ga) if (gb.has(g)) shared++
  return shared / (ga.size + gb.size - shared)
}

function reasonsFor(group: BurstRow[], volumeThreshold: number): BurstReason[] {
  const reasons: BurstReason[] = []
  if (group.length >= volumeThreshold) reasons.push('burst_volume')

  const perNetwork = new Map<string, number>()
  for (const r of group) perNetwork.set(r.ipHash, (perNetwork.get(r.ipHash) ?? 0) + 1)
  if ([...perNetwork.values()].some((n) => n >= SAME_NETWORK_MIN)) reasons.push('burst_same_network')

  const similar = group.some((r) => {
    const peers = group.filter((o) => o !== r && trigramSimilarity(r.transcript, o.transcript) >= SIMILARITY_MIN)
    return peers.length >= SIMILAR_PEERS_MIN
  })
  if (similar) reasons.push('burst_similar_text')
  return reasons
}

export function evaluateBurst(rows: BurstRow[], now: Date): { quarantine: Array<{ id: string; reasons: BurstReason[] }> } {
  const windowStart = now.getTime() - WINDOW_MS
  const recent = rows.filter((r) => r.createdAt.getTime() > windowStart)
  const historyCount = rows.length - recent.length
  const volumeThreshold = Math.max(MIN_VOLUME, Math.ceil((VOLUME_FACTOR * historyCount) / HISTORY_WINDOWS))

  const quarantine: Array<{ id: string; reasons: BurstReason[] }> = []
  for (const group of [recent.filter((r) => r.rating <= 2), recent.filter((r) => r.rating >= 4)]) {
    const reasons = reasonsFor(group, volumeThreshold)
    if (!reasons.length) continue
    for (const r of group) if (!r.quarantined) quarantine.push({ id: r.id, reasons })
  }
  return { quarantine }
}
