import { expect, test } from 'vitest'
import { LeadSchema } from './leads'

const base = { hospitalName: 'Shifo klinikasi', contactName: 'Aziz', turnstileToken: 't' }

test('a lead needs at least a phone or an email', () => {
  expect(LeadSchema.safeParse(base).success).toBe(false)
  expect(LeadSchema.safeParse({ ...base, phone: '+998901234567' }).success).toBe(true)
  expect(LeadSchema.safeParse({ ...base, email: 'a@b.uz' }).success).toBe(true)
})

test('lengths and email format are enforced', () => {
  expect(LeadSchema.safeParse({ ...base, hospitalName: 'x', phone: '1' }).success).toBe(false)
  expect(LeadSchema.safeParse({ ...base, email: 'not-an-email' }).success).toBe(false)
  expect(LeadSchema.safeParse({ ...base, phone: '1', message: 'x'.repeat(1001) }).success).toBe(false)
})
