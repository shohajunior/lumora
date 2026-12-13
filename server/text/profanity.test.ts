import { expect, test } from 'vitest'
import { maskProfanity } from './profanity'

test('masks Russian profanity as whole words', () => {
  expect(maskProfanity('ты сука')).toEqual({ text: 'ты ***', hadProfanity: true })
  expect(maskProfanity('это пиздец')).toEqual({ text: 'это ***', hadProfanity: true })
})

test('masks Uzbek profanity in Latin and Cyrillic', () => {
  expect(maskProfanity('jalab')).toEqual({ text: '***', hadProfanity: true })
  expect(maskProfanity('жалаб')).toEqual({ text: '***', hadProfanity: true })
})

test('does not touch innocent words that contain a rude substring', () => {
  for (const s of ['Меня нельзя оскорблять', 'Hamshira yaxshi', 'сукно на столе', 'Skype orqali']) {
    expect(maskProfanity(s)).toEqual({ text: s, hadProfanity: false })
  }
})
