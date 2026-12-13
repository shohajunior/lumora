import { expect, test } from 'vitest'
import en from './locales/en.json'
import ru from './locales/ru.json'
import uz from './locales/uz.json'

function flatten(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k
    if (typeof v === 'string') out[key] = v
    else Object.assign(out, flatten(v as Record<string, unknown>, key))
  }
  return out
}

const flat = { uz: flatten(uz), ru: flatten(ru), en: flatten(en) }

test('uz, ru and en have identical key sets', () => {
  const keys = (l: keyof typeof flat) => Object.keys(flat[l]).sort()
  expect(keys('ru')).toEqual(keys('uz'))
  expect(keys('en')).toEqual(keys('uz'))
})

test('no translation is empty', () => {
  for (const l of ['uz', 'ru', 'en'] as const) {
    for (const [k, v] of Object.entries(flat[l])) {
      expect(v.trim(), `${l}:${k}`).not.toBe('')
    }
  }
})

test("uz uses the modifier letter ʻ, never an apostrophe after o or g", () => {
  for (const [k, v] of Object.entries(flat.uz)) {
    expect(v, `uz:${k}`).not.toMatch(/[oOgG]['’]/)
  }
})
