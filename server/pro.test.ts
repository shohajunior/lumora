import { expect, test } from 'vitest'
import { EMPTY_PROFILE, ProfileSchema, cardOf, isPro, profileFromRow } from './pro'

const NOW = Date.parse('2026-11-18T12:00:00Z')

test('pro only while pro_until is in the future', () => {
  expect(isPro('2026-12-01T00:00:00Z', NOW)).toBe(true)
  expect(isPro('2026-11-18T11:59:59Z', NOW)).toBe(false)
  expect(isPro(null, NOW)).toBe(false)
  expect(isPro('not a date', NOW)).toBe(false)
})

test('profile accepts a filled card and an empty one', () => {
  const full = {
    about: 'Oilaviy klinika',
    phone: '+998 71 200-00-00',
    hours: 'Du–Sha 8:00–18:00',
    bookingUrl: 'https://example.uz/booking',
    photoUrl: 'https://example.uz/photo.jpg',
    services: [{ name: 'UZI', price: '150 000 soʻm' }],
  }
  expect(ProfileSchema.safeParse(full).success).toBe(true)
  expect(ProfileSchema.safeParse(EMPTY_PROFILE).success).toBe(true)
})

test('profile rejects http links, odd phones and too many services', () => {
  const base = { ...EMPTY_PROFILE }
  expect(ProfileSchema.safeParse({ ...base, photoUrl: 'http://example.uz/a.jpg' }).success).toBe(false)
  expect(ProfileSchema.safeParse({ ...base, bookingUrl: 'javascript:alert(1)' }).success).toBe(false)
  expect(ProfileSchema.safeParse({ ...base, phone: 'call me' }).success).toBe(false)
  expect(ProfileSchema.safeParse({ ...base, services: Array.from({ length: 9 }, () => ({ name: 'A', price: '' })) }).success).toBe(false)
})

test('a stored row with bad parts falls back instead of breaking the page', () => {
  expect(profileFromRow(null)).toEqual(EMPTY_PROFILE)
  const p = profileFromRow({ about: 'Salom', services: [{ name: 'EKG', price: '50 000' }, { nope: true }, 'x'] })
  expect(p.about).toBe('Salom')
  expect(p.services).toEqual([{ name: 'EKG', price: '50 000' }])
  expect(profileFromRow({ photo_url: 'http://insecure.uz/a.jpg' })).toEqual(EMPTY_PROFILE)
})

test('the list card carries at most three services', () => {
  const services = Array.from({ length: 5 }, (_, i) => ({ name: `S${i}`, price: '' }))
  expect(cardOf({ ...EMPTY_PROFILE, services }).services).toHaveLength(3)
})

test('demo Pro cards pass the same schema as the admin form', async () => {
  const { PRO_PROFILES } = await import('../scripts/demo-pro.mjs')
  for (const row of Object.values(PRO_PROFILES)) {
    const p = profileFromRow(row)
    expect(p).not.toEqual(EMPTY_PROFILE)
    expect(p.services.length).toBe(row.services.length)
  }
})
