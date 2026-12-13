import { z } from 'zod'
import { normalizeUzbek } from '../text/uz.js'

export const CATEGORIES = [
  'staff_attitude',
  'cleanliness',
  'waiting',
  'food',
  'medicine',
  'informal_payment',
  'treatment',
  'facilities',
  'other',
] as const

const text = (max: number) => z.string().trim().min(1).max(max)

export const FeedbackAnalysisSchema = z.object({
  language: z.enum(['uz', 'ru', 'en', 'mixed']),
  title: text(120),

  title_translations: z.object({ uz: text(120), ru: text(120), en: text(120) }).optional(),
  summary: text(600),
  translations: z.object({ uz: text(600), ru: text(600), en: text(600) }),
  category: z.enum(CATEGORIES),
  sentiment: z.number().min(-1).max(1),
  urgency: z.enum(['low', 'medium', 'high', 'critical']),
  credibility: z.number().int().min(0).max(100),
  credibility_reasons: z.array(z.string().max(40)).max(5),
  when_text: z.string().max(120).nullable(),
  recommended_action: text(300),
  patient_reply: text(600),
  is_spam: z.boolean(),
  profanity: z.boolean(),
})

export type FeedbackAnalysis = z.infer<typeof FeedbackAnalysisSchema>
export type Lang = 'uz' | 'ru' | 'en'

export function parseAnalysis(raw: string): FeedbackAnalysis | null {
  const unfenced = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  try {
    const parsed = FeedbackAnalysisSchema.safeParse(JSON.parse(unfenced))
    if (!parsed.success) return null
    const a = parsed.data

    return {
      ...a,
      ...(a.title_translations ? { title_translations: { ...a.title_translations, uz: normalizeUzbek(a.title_translations.uz) } } : {}),
      translations: { ...a.translations, uz: normalizeUzbek(a.translations.uz) },
      patient_reply: a.language === 'uz' ? normalizeUzbek(a.patient_reply) : a.patient_reply,
    }
  } catch {
    return null
  }
}

export const PATIENT_REPLY_FALLBACK: Record<Lang, string> = {
  uz: 'Rahmat! Fikringiz shifoxona rahbariyatiga yetkazildi. Javobni koʻrish uchun shu QR-kodni qayta skanerlang.',
  ru: 'Спасибо! Ваш отзыв передан руководству больницы. Чтобы увидеть ответ, отсканируйте этот QR-код ещё раз.',
  en: 'Thank you! Your feedback has been passed to the hospital management. Scan this QR code again to see the reply.',
}

const ACTION_FALLBACK: Record<Lang, string> = {
  uz: 'Fikrni oʻqib chiqing va kerak boʻlsa choralar koʻring.',
  ru: 'Прочитайте отзыв и при необходимости примите меры.',
  en: 'Read the feedback and take action if needed.',
}

const EMPTY_TEXT: Record<Lang, string> = {
  uz: 'Matnsiz baho',
  ru: 'Оценка без текста',
  en: 'Rating without text',
}

export function fallbackAnalysis(input: {
  transcript: string
  rating: 1 | 2 | 3 | 4 | 5
  lang: Lang
  hadProfanity: boolean
}): FeedbackAnalysis {
  const { rating, lang, hadProfanity } = input
  const body = input.transcript.trim() || EMPTY_TEXT[lang]
  const summary = body.slice(0, 600)
  return {
    language: lang,
    title: body.slice(0, 60),
    summary,
    translations: { uz: summary, ru: summary, en: summary },
    category: 'other',
    sentiment: (rating - 3) / 2,
    urgency: rating <= 2 ? 'medium' : 'low',
    credibility: 50,
    credibility_reasons: ['ai_unavailable'],
    when_text: null,
    recommended_action: ACTION_FALLBACK[lang],
    patient_reply: PATIENT_REPLY_FALLBACK[lang],
    is_spam: false,
    profanity: hadProfanity,
  }
}
