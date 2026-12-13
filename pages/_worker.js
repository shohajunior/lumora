export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname.startsWith('/api/')) {
      const target = new URL(url.pathname + url.search, 'https://sayro.xusnitdinov.workers.dev')
      const headers = new Headers(request.headers)
      headers.set('x-forwarded-host', url.host)
      headers.set('x-forwarded-proto', 'https')
      const init = { method: request.method, headers, redirect: 'manual' }
      if (request.method !== 'GET' && request.method !== 'HEAD') init.body = request.body
      return fetch(new Request(target, init))
    }
    return env.ASSETS.fetch(request)
  },
}
