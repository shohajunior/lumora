export const WINDOW_SECONDS = 30

export const windowOf = (nowMs: number): number => Math.floor(nowMs / (WINDOW_SECONDS * 1000))

export const secondsLeft = (nowMs: number): number => WINDOW_SECONDS - Math.floor((nowMs / 1000) % WINDOW_SECONDS)

export function demoCode(window: number): string {
  let h = (window ^ 0x9e3779b9) >>> 0
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0
  return ((h ^ (h >>> 16)) >>> 0).toString(36).padStart(7, '0').slice(0, 7)
}

/** The plate QR. The code is the current 30s window, and the page still opens Charvak. */
export function liveUrl(origin: string, win: number) {
  return `${origin.replace(/\/$/, '')}/q/charvak-lakeview?k=${demoCode(win)}`
}

/** Current window, plus the one before it, so a scan that crosses the flip still opens. */
export function codeIsLive(code: string, nowMs = Date.now()) {
  if (!/^[0-9a-z]{7}$/.test(code)) return false
  const w = windowOf(nowMs)
  return code === demoCode(w) || code === demoCode(w - 1)
}
