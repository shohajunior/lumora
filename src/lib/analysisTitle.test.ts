import { expect, test } from 'vitest'
import { titleOf } from './analysisTitle'

const translated = { title: 'Холодное питание', title_translations: { uz: 'Ovqat sovuq', ru: 'Холодное питание', en: 'Cold food' } }

test('returns the title in the requested language', () => {
  expect(titleOf(translated, 'uz')).toBe('Ovqat sovuq')
  expect(titleOf(translated, 'en')).toBe('Cold food')
})

test('falls back to the original title for reviews saved before translated titles existed', () => {
  expect(titleOf({ title: 'Холодное питание' }, 'en')).toBe('Холодное питание')
})
