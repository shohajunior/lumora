import { expect, test } from 'vitest'
import { detectLanguage } from './detect'

test('picks the first supported navigator language', () => {
  expect(detectLanguage(['ru-RU'], null)).toBe('ru')
  expect(detectLanguage(['de-DE', 'en-US'], null)).toBe('en')
})

test('falls back to uz when nothing is supported', () => {
  expect(detectLanguage(['fr'], null)).toBe('uz')
})

test('a stored valid choice wins over the browser', () => {
  expect(detectLanguage(['ru'], 'en')).toBe('en')
})

test('an invalid stored value is ignored', () => {
  expect(detectLanguage(['ru'], 'xx')).toBe('ru')
})
