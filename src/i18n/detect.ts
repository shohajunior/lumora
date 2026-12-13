export const LANGS = ['uz', 'ru', 'en'] as const
export type Lang = (typeof LANGS)[number]

export const LANG_STORAGE_KEY = 'medovoz.lang'

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && (LANGS as readonly string[]).includes(value)
}

export function detectLanguage(navigatorLanguages: readonly string[], stored: string | null): Lang {
  if (isLang(stored)) return stored
  for (const raw of navigatorLanguages) {
    const base = raw.toLowerCase().split('-')[0]
    if (isLang(base)) return base
  }
  return 'uz'
}
