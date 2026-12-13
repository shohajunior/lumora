type TurnstileApi = {
  render(el: HTMLElement, options: Record<string, unknown>): string
  remove(id: string): void
}
declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const TEST_TOKEN = 'XXXX.DUMMY.TOKEN.XXXX'
const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
let scriptLoaded: Promise<void> | undefined

function loadScript(): Promise<void> {
  scriptLoaded ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = SCRIPT_SRC
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => reject(new Error('turnstile_script'))
    document.head.appendChild(s)
  })
  return scriptLoaded
}

export async function getTurnstileToken(siteKey: string): Promise<string> {
  if (!siteKey || siteKey.startsWith('1x0000000000')) return TEST_TOKEN
  await loadScript()
  return new Promise((resolve, reject) => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    let widgetId = ''
    let timer: ReturnType<typeof setTimeout> | undefined
    const finish = (fn: () => void) => {
      clearTimeout(timer)
      if (widgetId) window.turnstile?.remove(widgetId)
      host.remove()
      fn()
    }
    timer = setTimeout(() => finish(() => reject(new Error('turnstile_timeout'))), 10_000)
    widgetId = window.turnstile!.render(host, {
      sitekey: siteKey,
      appearance: 'interaction-only',
      callback: (token: string) => finish(() => resolve(token)),
      'error-callback': () => finish(() => reject(new Error('turnstile_error'))),
    })
  })
}
