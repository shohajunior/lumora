import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

const hmacHex = (key: string, data: string) => createHmac('sha256', key).update(data).digest('hex')

export function hashIp(ip: string, secret: string, now: Date): string {
  const day = now.toISOString().slice(0, 10)
  return hmacHex(`${secret}:${day}`, ip)
}

export function hashDevice(deviceId: string, secret: string): string {
  return hmacHex(secret, `device:${deviceId}`)
}

const b64 = (buf: Buffer | string) => Buffer.from(buf).toString('base64url')

export function signToken(payload: object, secret: string): string {
  const body = b64(JSON.stringify(payload))
  const sig = createHmac('sha256', secret).update(body).digest()
  return `${body}.${b64(sig)}`
}

export function verifyToken<T>(token: string, secret: string): T | null {
  const parts = token.split('.')
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null
  const [body, sig] = parts as [string, string]
  const expected = createHmac('sha256', secret).update(body).digest()
  const given = Buffer.from(sig, 'base64url')
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as T
  } catch {
    return null
  }
}

export function sha256Hex(data: string): string {
  return createHash('sha256').update(data).digest('hex')
}
