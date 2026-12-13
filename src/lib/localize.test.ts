import { expect, test } from 'vitest'
import { localizeLabel, localizeName } from './localize'

test('Uzbek names stay as they are in the Uzbek interface', () => {
  expect(localizeName('Toshkent', 'uz')).toBe('Toshkent')
  expect(localizeLabel('Kardiologiya · 214-palata', 'uz')).toBe('Kardiologiya · 214-palata')
})

test('cities, districts, departments, wards and roles are translated to Russian', () => {
  expect(localizeName('Toshkent', 'ru')).toBe('Ташкент')
  expect(localizeName('Yunusobod tumani', 'ru')).toBe('Юнусабадский район')
  expect(localizeName('Fargʻona', 'ru')).toBe('Фергана')
  expect(localizeName('Fargʻona', 'ru')).toBe('Фергана')
  expect(localizeName('kardiolog', 'ru')).toBe('Кардиолог')
  expect(localizeLabel('Kardiologiya · 214-palata', 'ru')).toBe('Кардиология · Палата 214')
  expect(localizeLabel('Terapiya · Qabulxona', 'ru')).toBe('Терапия · Регистратура')
})

test('English names are translated and unknown names pass through', () => {
  expect(localizeName('Samarqand', 'en')).toBe('Samarkand')
  expect(localizeName('305-palata', 'en')).toBe('Ward 305')
  expect(localizeName('Some New Clinic', 'ru')).toBe('Some New Clinic')
  expect(localizeName(null, 'ru')).toBe('')
})

test('Uzbek stays Uzbek for a poster printed in Uzbek, whatever the interface language is', () => {
  expect(localizeName('Kardiologiya', 'uz')).toBe('Kardiologiya')
  expect(localizeName('Kardiologiya', 'en')).toBe('Cardiology')
})
