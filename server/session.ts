import { signToken, verifyToken } from './crypto.js'
import { HttpError } from './http.js'

export type Session = {
  qrId: string
  hospitalId: string
  placeId: string | null
  staffId: string | null
  deviceHash: string
  lang: 'uz' | 'ru' | 'en'

  placeLabel?: string
  entry?: 'web'
  exp: number
}

const TTL_SECONDS = 1800

export function createSessionToken(s: Omit<Session, 'exp'>, secret: string, nowSec: number): string {
  return signToken({ ...s, exp: nowSec + TTL_SECONDS }, secret)
}

export function readSession(req: Request, secret: string, nowSec: number): Session {
  const token = req.headers.get('x-medovoz-session')
  const session = token ? verifyToken<Session>(token, secret) : null
  if (!session || typeof session.exp !== 'number' || session.exp < nowSec) {
    throw new HttpError(401, 'session_invalid')
  }
  return session
}
