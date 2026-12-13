import { expect, test } from 'vitest'
import { buildFeedbackRow } from './feedback'
import { fallbackAnalysis, type FeedbackAnalysis } from './ai/schema'
import type { Session } from './session'

const session: Session = {
  qrId: 'q1',
  hospitalId: 'h1',
  placeId: 'p1',
  staffId: null,
  deviceHash: 'dev',
  lang: 'ru',
  exp: 9999999999,
}
const base = fallbackAnalysis({ transcript: 'x', rating: 2, lang: 'ru', hadProfanity: false })
const row = (analysis: FeedbackAnalysis, extra: Partial<Parameters<typeof buildFeedbackRow>[0]> = {}) =>
  buildFeedbackRow({
    session,
    rating: 2,
    messages: [{ role: 'patient', content: 'ok' }],
    analysis,
    analysisSource: 'ai',
    ipHash: 'iph',
    ...extra,
  })

test('counted needs credibility >= 60 and no spam flag', () => {
  expect(row({ ...base, credibility: 59 }).counted).toBe(false)
  expect(row({ ...base, credibility: 60 }).counted).toBe(true)
  expect(row({ ...base, credibility: 90, is_spam: true }).counted).toBe(false)
})

test('mixed language falls back to the session language', () => {
  expect(row({ ...base, language: 'mixed' }).language).toBe('ru')
  expect(row({ ...base, language: 'en' }).language).toBe('en')
})

test('the stored transcript has personal data removed and swearing masked', () => {
  const r = row(base, { messages: [{ role: 'patient', content: 'zvonite +998901234567 сука' }] })
  expect(r.transcript).toBe('zvonite [telefon] ***')
})

test('ids, hashes, oath and fixed defaults come from the session', () => {
  const r = row({ ...base, credibility: 70 })
  expect(r).toMatchObject({
    hospital_id: 'h1',
    qr_id: 'q1',
    place_id: 'p1',
    staff_id: null,
    device_id_hash: 'dev',
    ip_hash: 'iph',
    oath_accepted: true,
    quarantined: false,
    analysis_source: 'ai',
    rating: 2,
  })
})

test('a review written from the website, without a QR scan, is kept but never counted', () => {
  const web = buildFeedbackRow({ session: { ...session, entry: 'web' }, rating: 1, messages: [{ role: 'patient', content: 'ok' }], analysis: { ...base, credibility: 95 }, analysisSource: 'ai', ipHash: 'iph' })
  expect(web.entry).toBe('web')
  expect(web.counted).toBe(false)
  expect(row({ ...base, credibility: 95 }).entry).toBe('qr')
})

test('a new review is published to the public page and the doctor only after 24 hours', () => {
  const before = Date.now()
  const r = row({ ...base, credibility: 90 })
  const delay = new Date(r.published_at).getTime() - before
  expect(delay).toBeGreaterThanOrEqual(24 * 3600_000 - 1000)
  expect(delay).toBeLessThan(24 * 3600_000 + 5000)
})
