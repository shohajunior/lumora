import { expect, test } from 'vitest'
import { normalizeUzbek } from './uz'

test("o' and g' become oʻ and gʻ (U+02BB), in any case and with any apostrophe shape", () => {
  expect(normalizeUzbek("bog'liq o'zbek O'zbekiston go'sht")).toBe('bogʻliq oʻzbek Oʻzbekiston goʻsht')
  expect(normalizeUzbek('o’zbek o‘zbek')).toBe('oʻzbek oʻzbek')
})

test("other apostrophes inside a word become the glottal stop ʼ (U+02BC)", () => {
  expect(normalizeUzbek("e'tiborli ba'zan ma'lumot")).toBe('eʼtiborli baʼzan maʼlumot')
})

test('text without such apostrophes is untouched, including quoted words and other languages', () => {
  const same = ["Shifo klinikasi 'yaxshi' dedi", 'Спасибо, всё понятно', 'Thank you']
  for (const s of same) expect(normalizeUzbek(s)).toBe(s)
})
