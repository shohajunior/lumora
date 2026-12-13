import { expect, test } from 'vitest'
import { ReplyBody, cleanReply, isVisibleToDoctor, mayReply, type ReplyTarget } from './reply'

const row = (over: Partial<ReplyTarget> = {}): ReplyTarget => ({
  hospital_id: 'h1',
  staff_id: 's1',
  counted: true,
  quarantined: false,
  deleted_at: null,
  analysis: { category: 'treatment', urgency: 'low' },
  ...over,
})
const doctor = { role: 'doctor' as const, hospitalId: 'h1', staffId: 's1' }
const chief = { role: 'chief' as const, hospitalId: 'h1', staffId: null }

test('a doctor may reply only to a visible review about themselves', () => {
  expect(mayReply(doctor, row())).toBe(true)
  expect(mayReply(doctor, row({ staff_id: 's2' }))).toBe(false)
  expect(mayReply(doctor, row({ staff_id: null }))).toBe(false)
  expect(mayReply({ ...doctor, staffId: null }, row())).toBe(false)
})

test('a doctor cannot reply to what the doctor view hides', () => {
  expect(mayReply(doctor, row({ counted: false }))).toBe(false)
  expect(mayReply(doctor, row({ quarantined: true }))).toBe(false)
  expect(mayReply(doctor, row({ analysis: { category: 'informal_payment', urgency: 'low' } }))).toBe(false)
  expect(mayReply(doctor, row({ analysis: { category: 'treatment', urgency: 'critical' } }))).toBe(false)
})

test('head doctors and directors may reply to any live review of their own hospital, not another one', () => {
  expect(mayReply(chief, row({ counted: false, quarantined: true }))).toBe(true)
  expect(mayReply({ ...chief, role: 'director' }, row({ staff_id: null }))).toBe(true)
  expect(mayReply(chief, row({ hospital_id: 'h2' }))).toBe(false)
})

test('nobody replies to a deleted review', () => {
  expect(mayReply(chief, row({ deleted_at: '2026-11-18T00:00:00Z' }))).toBe(false)
  expect(mayReply(doctor, row({ deleted_at: '2026-11-18T00:00:00Z' }))).toBe(false)
})

test('isVisibleToDoctor matches the SQL view rules', () => {
  expect(isVisibleToDoctor(row())).toBe(true)
  expect(isVisibleToDoctor(row({ analysis: null }))).toBe(true)
  expect(isVisibleToDoctor(row({ deleted_at: 'x' }))).toBe(false)
})

test('the request body needs a uuid and a non-trivial text of at most 1000 characters', () => {
  const id = '00000000-0000-4000-8000-0000000000a1'
  expect(ReplyBody.safeParse({ feedbackId: id, text: 'Спасибо за отзыв' }).success).toBe(true)
  expect(ReplyBody.safeParse({ feedbackId: 'nope', text: 'Спасибо' }).success).toBe(false)
  expect(ReplyBody.safeParse({ feedbackId: id, text: ' ' }).success).toBe(false)
  expect(ReplyBody.safeParse({ feedbackId: id, text: 'x'.repeat(1001) }).success).toBe(false)
})

test('personal data typed into a reply is stripped', () => {
  expect(cleanReply('  Позвоните +998 90 123 45 67  ')).toBe('Позвоните [telefon]')
})
