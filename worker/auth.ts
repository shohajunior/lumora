export interface AuthEnv {
  DB: D1Database
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  AUTH_SECRET?: string
}

const COOKIE = 'sayro_session'
const STATE = 'sayro_oauth'
const SESSION_SECONDS = 60 * 60 * 24 * 14

const noStore = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }

function json(body: unknown, status = 200, cookies: string[] = []) {
  const headers = new Headers(noStore)
  for (const cookie of cookies) headers.append('set-cookie', cookie)
  return new Response(JSON.stringify(body), { status, headers })
}

function redirect(location: string, cookies: string[] = []) {
  const headers = new Headers({ location })
  for (const cookie of cookies) headers.append('set-cookie', cookie)
  return new Response(null, { status: 302, headers })
}

function originOf(request: Request) {
  const url = new URL(request.url)
  const host = request.headers.get('x-forwarded-host')
  const proto = request.headers.get('x-forwarded-proto') ?? url.protocol.replace(':', '')
  return host ? `${proto}://${host}` : url.origin
}

function secure(origin: string) {
  return origin.startsWith('https://')
}

function cookie(name: string, value: string, maxAge: number, https: boolean) {
  const parts = [`${name}=${value}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAge}`]
  if (https) parts.push('Secure')
  return parts.join('; ')
}

function readCookie(request: Request, name: string) {
  const raw = request.headers.get('cookie')
  if (!raw) return ''
  for (const part of raw.split(';')) {
    const item = part.trim()
    const eq = item.indexOf('=')
    if (eq > 0 && item.slice(0, eq) === name) return item.slice(eq + 1)
  }
  return ''
}

function bytesToBase64Url(bytes: Uint8Array) {
  let bin = ''
  for (const byte of bytes) bin += String.fromCharCode(byte)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function hmac(secret: string, value: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const signed = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value))
  return bytesToBase64Url(new Uint8Array(signed))
}

function same(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

async function seal(secret: string, payload: string) {
  return `${payload}.${await hmac(secret, payload)}`
}

async function open(secret: string, token: string) {
  const dot = token.lastIndexOf('.')
  if (dot <= 0) return ''
  const payload = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  const expected = await hmac(secret, payload)
  return same(sig, expected) ? payload : ''
}

function ready(env: AuthEnv) {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.AUTH_SECRET)
}

function pictureOf(value: unknown) {
  if (typeof value !== 'string' || value.length > 500 || !value.startsWith('https://')) return ''
  return value
}

async function accountFromSession(env: AuthEnv, request: Request) {
  if (!env.AUTH_SECRET) return null
  const id = await open(env.AUTH_SECRET, readCookie(request, COOKIE))
  if (!id) return null
  const now = Math.floor(Date.now() / 1000)
  const row = await env.DB.prepare(
    `SELECT accounts.email AS email, accounts.name AS name, accounts.picture AS picture, sessions.expires_at AS expires_at
     FROM sessions JOIN accounts ON accounts.id = sessions.account_id WHERE sessions.id = ?`,
  ).bind(id).first<{ email: string; name: string; picture: string; expires_at: number }>()
  if (!row || row.expires_at < now) {
    await env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(id).run()
    return null
  }
  return { email: row.email, name: row.name, picture: row.picture }
}

export async function handleAuth(request: Request, env: AuthEnv, path: string): Promise<Response | null> {
  if (!path.startsWith('/api/auth/')) return null
  const origin = originOf(request)
  const https = secure(origin)

  if (request.method === 'GET' && path === '/api/auth/me') {
    const account = await accountFromSession(env, request)
    return account ? json(account) : json({ error: 'signed_out' }, 401)
  }

  if (request.method === 'POST' && path === '/api/auth/logout') {
    if (env.AUTH_SECRET) {
      const id = await open(env.AUTH_SECRET, readCookie(request, COOKIE))
      if (id) await env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(id).run()
    }
    return json({ ok: true }, 200, [cookie(COOKIE, '', 0, https)])
  }

  if (request.method === 'GET' && path === '/api/auth/google') {
    if (!ready(env) || !env.AUTH_SECRET) return redirect(`${origin}/login?error=unconfigured`)
    const exp = Math.floor(Date.now() / 1000) + 600
    const nonce = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(16)))
    const payload = `${nonce}.${exp}`
    const state = await seal(env.AUTH_SECRET, payload)
    const redirectUri = `${origin}/api/auth/callback`
    const query = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID ?? '',
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state: payload,
      prompt: 'select_account',
    })
    return redirect(`https://accounts.google.com/o/oauth2/v2/auth?${query}`, [cookie(STATE, state, 600, https)])
  }

  if (request.method === 'GET' && path === '/api/auth/callback') {
    const fail = redirect(`${origin}/login?error=google`, [cookie(STATE, '', 0, https)])
    if (!ready(env) || !env.AUTH_SECRET) return redirect(`${origin}/login?error=unconfigured`, [cookie(STATE, '', 0, https)])
    const url = new URL(request.url)
    const code = url.searchParams.get('code') ?? ''
    const state = url.searchParams.get('state') ?? ''
    const sealed = await open(env.AUTH_SECRET, readCookie(request, STATE))
    const exp = Number(sealed.split('.')[1] ?? 0)
    if (!code || !state || state !== sealed || exp < Math.floor(Date.now() / 1000)) return fail
    const redirectUri = `${origin}/api/auth/callback`
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID ?? '',
        client_secret: env.GOOGLE_CLIENT_SECRET ?? '',
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    })
    if (!tokenRes.ok) return fail
    const token = (await tokenRes.json()) as { access_token?: string }
    if (!token.access_token) return fail
    const infoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { authorization: `Bearer ${token.access_token}` },
    })
    if (!infoRes.ok) return fail
    const info = (await infoRes.json()) as { email?: string; email_verified?: boolean; name?: string; picture?: string }
    const email = typeof info.email === 'string' ? info.email.trim().toLowerCase() : ''
    if (!email.includes('@') || email.length > 200 || info.email_verified === false) return fail
    const name = typeof info.name === 'string' ? info.name.trim().slice(0, 80) : ''
    const picture = pictureOf(info.picture)
    const created = new Date().toISOString()
    await env.DB.prepare(
      `INSERT INTO accounts (id, email, name, picture, provider, created_at)
       VALUES (?, ?, ?, ?, 'google', ?)
       ON CONFLICT(email) DO UPDATE SET name = excluded.name, picture = excluded.picture`,
    ).bind(crypto.randomUUID(), email, name, picture, created).run()
    const account = await env.DB.prepare('SELECT id FROM accounts WHERE email = ?').bind(email).first<{ id: string }>()
    if (!account) return fail
    const sessionId = crypto.randomUUID()
    const sessionExp = Math.floor(Date.now() / 1000) + SESSION_SECONDS
    await env.DB.prepare('INSERT INTO sessions (id, account_id, expires_at) VALUES (?, ?, ?)').bind(sessionId, account.id, sessionExp).run()
    const session = await seal(env.AUTH_SECRET, sessionId)
    return redirect(`${origin}/`, [cookie(COOKIE, session, SESSION_SECONDS, https), cookie(STATE, '', 0, https)])
  }

  return json({ error: 'not_implemented' }, 404)
}
