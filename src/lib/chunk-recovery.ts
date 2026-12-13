const KEY = 'medovoz.chunk-reload'

export function installChunkRecovery(): void {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault()
    recover()
  })
}

export function isChunkError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '')
  return /dynamically imported module|Importing a module script failed|error loading dynamically imported/i.test(message)
}

export function recover(): void {
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0)
    if (Date.now() - last < 15000) return
    sessionStorage.setItem(KEY, String(Date.now()))
  } catch {
    return
  }
  window.location.reload()
}
