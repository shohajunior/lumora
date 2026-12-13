import { expect, test } from 'vitest'
import { redactPii } from './pii'

test('redacts an +998 phone with separators', () => {
  expect(redactPii('Tel: +998 90 123-45-67').text).toBe('Tel: [telefon]')
})

test('redacts bare 9-digit mobile numbers and spaced local numbers', () => {
  expect(redactPii('901234567').text).toBe('[telefon]')
  expect(redactPii('90 123 45 67').text).toBe('[telefon]')
  expect(redactPii('998901234567').text).toBe('[telefon]')
})

test('redacts passport, email and 14-digit JSHSHIR', () => {
  expect(redactPii('pasport AA1234567').text).toBe('pasport [pasport]')
  expect(redactPii('AD 1234567').text).toBe('[pasport]')
  expect(redactPii('a@b.uz').text).toBe('[email]')
  expect(redactPii('JSHSHIR 12345678901234').text).toBe('JSHSHIR [JSHSHIR]')
})

test('reports what was found', () => {
  expect(redactPii('+998901234567 va a@b.uz').found.sort()).toEqual(['email', 'phone'])
})

test('leaves ordinary hospital text untouched', () => {
  for (const s of ['214-palata, 3 soat kutdim', '2026-yil 17-noyabr', 'soat 23:40 da, 3-qavat']) {
    const r = redactPii(s)
    expect(r.text).toBe(s)
    expect(r.found).toEqual([])
  }
})

test('redacts passports in lowercase and phones with any mix of separators', () => {
  expect(redactPii('pasport aa1234567').text).toBe('pasport [pasport]')
  for (const phone of ['90.123.45.67', '(90) 123-45-67', '+998 (90) 123 45 67', '90 123 45-67', '+998.90.123.45.67']) {
    expect(redactPii(`raqamim ${phone} edi`).text, phone).toBe('raqamim [telefon] edi')
  }
})
