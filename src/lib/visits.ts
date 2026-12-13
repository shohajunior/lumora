export type Visit = { token: string; label: string; at: number }

const KEY = 'medovoz.visits'
const WEEK = 7 * 86400_000

function read(): Visit[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown
    return Array.isArray(raw) ? raw.filter((v): v is Visit => !!v && typeof (v as Visit).token === 'string' && typeof (v as Visit).at === 'number') : []
  } catch {
    return []
  }
}

export function recentVisits(now = Date.now()): Visit[] {
  return read().filter((v) => now - v.at < WEEK).sort((a, b) => b.at - a.at).slice(0, 5)
}

export function rememberVisit(token: string, label: string, now = Date.now()): void {
  if (!token || token.startsWith('web:')) return
  const next = [{ token, label, at: now }, ...read().filter((v) => v.token !== token)].filter((v) => now - v.at < WEEK).slice(0, 10)
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    return
  }
}
