export const CONTACT_EMAIL = 'sayra.uzb@gmail.com'

export const LEGAL_UPDATED = '2026-11-18'

export type LegalLang = 'uz' | 'ru' | 'en'

const NO_EMAIL: Record<LegalLang, string> = {
  uz: 'Biz bilan bosh sahifadagi «Shifoxonani ulash» shakli orqali bogʻlaning.',
  ru: 'Свяжитесь с нами через форму заявки на главной странице.',
  en: 'Contact us through the request form on the home page.',
}

export function contactLine(lang: LegalLang): string {
  if (CONTACT_EMAIL) return { uz: 'Aloqa', ru: 'Связь', en: 'Contact' }[lang] + `: ${CONTACT_EMAIL}`
  return NO_EMAIL[lang]
}
