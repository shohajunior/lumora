import { expect, test } from 'vitest'
import { fallbackAnalysis } from './ai/schema'
import { applyGrounding, ungroundedNumbers } from './grounding'

const base = (summary: string) => ({
  ...fallbackAnalysis({ transcript: 'x', rating: 2, lang: 'ru', hadProfanity: false }),
  credibility: 82,
  title: 'Пациент недоволен',
  summary,
  translations: { uz: summary, ru: summary, en: summary },
})

test('numbers that the patient said or that belong to the place are grounded', () => {
  const a = base('Пациент сообщает, что в 214 палате 40 минут никто не приходил около 23:00.')
  expect(ungroundedNumbers(a, 'Вчера в 23:00 ждал 40 минут', 'Kardiologiya · 214-palata')).toEqual([])
})

test('a number the patient never said is flagged and lowers credibility below the counting threshold', () => {
  const a = base('Пациент ждал 90 минут.')
  expect(ungroundedNumbers(a, 'долго ждал', 'Kardiologiya')).toEqual(['90'])
  const out = applyGrounding(a, 'долго ждал', 'Kardiologiya')
  expect(out.credibility).toBeLessThan(60)
  expect(out.credibility_reasons).toContain('ungrounded_number')
})

test('an analysis without invented numbers is returned unchanged', () => {
  const a = base('Пациент недоволен очередью.')
  expect(applyGrounding(a, 'очередь', '')).toBe(a)
})
