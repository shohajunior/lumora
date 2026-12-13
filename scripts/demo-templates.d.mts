export type Template = {
  l: 'uz' | 'ru' | 'en'
  r: number
  text: string
  cat: string
  urg: string
  title: string
  ru: string
  uz: string
  en: string
  action: string
  cred: number
  when: string | null
}

export const REPLY: Record<'uz' | 'ru' | 'en', string>
export const TITLES: Record<string, { uz: string; en: string }>
export const NEGATIVE: Template[]
export const NEUTRAL: Template[]
export const POSITIVE: Template[]
export function analysisOf(e: Template): Record<string, unknown>
