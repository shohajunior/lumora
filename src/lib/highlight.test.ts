import { expect, test } from 'vitest'
import { splitHighlights } from './highlight'

const text = 'Хвалят медсестёр, но жалуются на холодное питание.'

test('returns the whole text as one plain segment when there are no highlights', () => {
  expect(splitHighlights(text, undefined)).toEqual([{ text, mark: false }])
  expect(splitHighlights(text, [])).toEqual([{ text, mark: false }])
})

test('marks a phrase and keeps the text around it intact', () => {
  const out = splitHighlights(text, ['жалуются на холодное питание'])
  expect(out).toEqual([
    { text: 'Хвалят медсестёр, но ', mark: false },
    { text: 'жалуются на холодное питание', mark: true },
    { text: '.', mark: false },
  ])
  expect(out.map((s) => s.text).join('')).toBe(text)
})

test('marks several phrases in text order, whatever order they are given in', () => {
  const out = splitHighlights(text, ['холодное питание', 'Хвалят медсестёр'])
  expect(out.filter((s) => s.mark).map((s) => s.text)).toEqual(['Хвалят медсестёр', 'холодное питание'])
})

test('ignores phrases that are not in the text', () => {
  expect(splitHighlights(text, ['нет такого'])).toEqual([{ text, mark: false }])
})

test('merges overlapping phrases instead of marking text twice', () => {
  const out = splitHighlights('aaa bbb ccc', ['aaa bbb', 'bbb ccc'])
  expect(out).toEqual([{ text: 'aaa bbb ccc', mark: true }])
})
