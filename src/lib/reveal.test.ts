import { expect, test } from 'vitest'
import { revealParts } from './reveal'

test('splits a plain text into numbered words and the spaces between them', () => {
  const { parts, words } = revealParts('Пациенты хвалят медсестёр')
  expect(words).toBe(3)
  expect(parts.filter((p) => p.kind === 'word').map((p) => (p.kind === 'word' ? [p.text, p.index] : null))).toEqual([
    ['Пациенты', 0],
    ['хвалят', 1],
    ['медсестёр', 2],
  ])
  expect(parts.filter((p) => p.kind === 'space')).toHaveLength(2)
})

test('puts the text back together exactly', () => {
  const text = 'Хвалят медсестёр, но жалуются на холодное питание.'
  const { parts } = revealParts(text, ['жалуются на холодное питание'])
  expect(parts.map((p) => p.text).join('')).toBe(text)
})

test('a highlighted phrase stays whole and takes as many places as it has words', () => {
  const { parts, words } = revealParts('Хвалят медсестёр, но жалуются на холодное питание.', ['жалуются на холодное питание'])
  const mark = parts.find((p) => p.kind === 'mark')
  expect(mark).toEqual({ kind: 'mark', text: 'жалуются на холодное питание', index: 3 })

  expect(words).toBe(8)
  expect(parts[parts.length - 1]).toEqual({ kind: 'word', text: '.', index: 7 })
})

test('an empty text has nothing to reveal', () => {
  expect(revealParts('')).toEqual({ parts: [], words: 0 })
})

test('leading and repeated spaces are kept as spaces, not as words', () => {
  const { parts, words } = revealParts('  один   два ')
  expect(words).toBe(2)
  expect(parts.map((p) => p.text).join('')).toBe('  один   два ')
})
