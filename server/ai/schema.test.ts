import { expect, test } from 'vitest'
import { FeedbackAnalysisSchema, PATIENT_REPLY_FALLBACK, fallbackAnalysis, parseAnalysis } from './schema'

const valid = {
  language: 'uz',
  title: 'Kechasi hamshira chaqiruvga kelmadi',
  summary: 'Bemor kechasi chaqiruvga 40 daqiqa javob bermaganini aytdi.',
  translations: {
    uz: 'Kechasi chaqiruvga 40 daqiqa javob berilmadi.',
    ru: 'Ночью на вызов не отвечали 40 минут.',
    en: 'The night call was not answered for 40 minutes.',
  },
  category: 'staff_attitude',
  sentiment: -0.6,
  urgency: 'high',
  credibility: 82,
  credibility_reasons: ['has_time', 'has_place'],
  when_text: 'kecha, taxminan 23:00',
  recommended_action: 'Navbatchi smena bilan suhbatlashing.',
  patient_reply: 'Rahmat, murojaatingiz yetkazildi.',
  is_spam: false,
  profanity: false,
}

test('a valid analysis parses, with or without a json code fence', () => {
  expect(parseAnalysis(JSON.stringify(valid))).toEqual(valid)
  expect(parseAnalysis('```json\n' + JSON.stringify(valid) + '\n```')).toEqual(valid)
})

test('invalid analyses are rejected', () => {
  expect(parseAnalysis(JSON.stringify({ ...valid, urgency: 'urgent' }))).toBeNull()
  expect(parseAnalysis(JSON.stringify({ ...valid, credibility: 101 }))).toBeNull()
  const { patient_reply: _omit, ...missing } = valid
  expect(parseAnalysis(JSON.stringify(missing))).toBeNull()
  expect(parseAnalysis('not json')).toBeNull()
})

test('the fallback analysis is schema-valid and carries the right signals', () => {
  const a = fallbackAnalysis({ transcript: 'Врач был груб', rating: 1, lang: 'ru', hadProfanity: true })
  expect(FeedbackAnalysisSchema.safeParse(a).success).toBe(true)
  expect(a.patient_reply).toBe(PATIENT_REPLY_FALLBACK.ru)
  expect(a.sentiment).toBe(-1)
  expect(a.profanity).toBe(true)
  expect(a.credibility_reasons).toEqual(['ai_unavailable'])
})

test('the fallback survives a very long transcript and a blank one', () => {
  const long = fallbackAnalysis({ transcript: 'x'.repeat(5000), rating: 3, lang: 'en', hadProfanity: false })
  expect(FeedbackAnalysisSchema.safeParse(long).success).toBe(true)
  const blank = fallbackAnalysis({ transcript: '   ', rating: 5, lang: 'uz', hadProfanity: false })
  expect(FeedbackAnalysisSchema.safeParse(blank).success).toBe(true)
})

test("parseAnalysis normalises Uzbek apostrophes in translations.uz and in a Uzbek patient reply", () => {
  const raw = JSON.stringify({
    ...valid,
    language: 'uz',
    translations: { ...valid.translations, uz: "bo'lim rahbariyatiga yetkazildi" },
    patient_reply: "Rahmat, ko'rib chiqamiz.",
  })
  const out = parseAnalysis(raw)
  expect(out?.translations.uz).toBe(`bo${String.fromCharCode(0x2bb)}lim rahbariyatiga yetkazildi`)
  expect(out?.patient_reply).toBe(`Rahmat, ko${String.fromCharCode(0x2bb)}rib chiqamiz.`)
})

test("parseAnalysis leaves an English patient reply alone (o'clock must stay)", () => {
  const out = parseAnalysis(JSON.stringify({ ...valid, language: 'en', patient_reply: "We will reply by 5 o'clock." }))
  expect(out?.patient_reply).toBe("We will reply by 5 o'clock.")
})

test('translated titles are kept, with the Uzbek one normalised', () => {
  const withTitles = {
    ...valid,
    title_translations: { uz: "Kechasi hamshira chaqiruvga kelmadi o'z vaqtida", ru: 'Медсестра не пришла на ночной вызов', en: 'Nurse did not answer the night call' },
  }
  const out = parseAnalysis(JSON.stringify(withTitles))
  expect(out?.title_translations?.ru).toBe('Медсестра не пришла на ночной вызов')
  expect(out?.title_translations?.uz).toBe(`Kechasi hamshira chaqiruvga kelmadi o${String.fromCharCode(0x2bb)}z vaqtida`)
})

test('an analysis without translated titles stays valid (rows saved before the field existed)', () => {
  const out = parseAnalysis(JSON.stringify(valid))
  expect(out).not.toBeNull()
  expect(out?.title_translations).toBeUndefined()
})
