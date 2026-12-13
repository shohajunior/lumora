import { expect, test } from 'vitest'
import { fallbackAnalysis } from './ai/schema'
import { isEditable, toMyFeedbackItem } from './my-feedback'

const now = new Date('2026-11-18T12:00:00Z')
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600_000).toISOString()
const row = (over: Partial<Parameters<typeof isEditable>[0]> = {}) => ({
  device_id_hash: 'dev1',
  status: 'new',
  created_at: hoursAgo(23),
  deleted_at: null,
  ...over,
})

test('a review is editable only by its device, while new, undeleted and younger than 24 h', () => {
  expect(isEditable(row(), 'dev1', now)).toBe(true)
  expect(isEditable(row({ created_at: hoursAgo(25) }), 'dev1', now)).toBe(false)
  expect(isEditable(row({ status: 'in_progress' }), 'dev1', now)).toBe(false)
  expect(isEditable(row(), 'other', now)).toBe(false)
  expect(isEditable(row({ deleted_at: hoursAgo(1) }), 'dev1', now)).toBe(false)
})

test('toMyFeedbackItem picks the summary in the requested language and marks editability', () => {
  const analysis = {
    ...fallbackAnalysis({ transcript: 'x', rating: 2, lang: 'uz', hadProfanity: false }),
    translations: { uz: 'uz matn', ru: 'ru текст', en: 'en text' },
    patient_reply: 'Rahmat',
  }
  const item = toMyFeedbackItem(
    { id: 'f1', created_at: hoursAgo(1), rating: 2, status: 'new', analysis, device_id_hash: 'dev1', deleted_at: null },
    'Javob',
    'ru',
    'dev1',
    now,
  )
  expect(item).toEqual({
    id: 'f1',
    createdAt: hoursAgo(1),
    rating: 2,
    status: 'new',
    summary: 'ru текст',
    patientReply: 'Rahmat',
    hospitalReply: 'Javob',
    editable: true,
  })
})
