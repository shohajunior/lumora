import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { detectLanguage, LANG_STORAGE_KEY, type Lang } from './detect'
import en from './locales/en.json'
import ru from './locales/ru.json'
import uz from './locales/uz.json'

export { detectLanguage, LANGS, type Lang } from './detect'

function readStored(): string | null {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY)
  } catch {
    return null
  }
}

export function setLanguage(lang: Lang) {
  void i18n.changeLanguage(lang)
  document.documentElement.lang = lang
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang)
  } catch {
  }
}

const initial = detectLanguage(navigator.languages ?? [navigator.language], readStored())

void i18n.use(initReactI18next).init({
  resources: { uz: { translation: uz }, ru: { translation: ru }, en: { translation: en } },
  lng: initial,
  fallbackLng: 'uz',
  interpolation: { escapeValue: false },
})
document.documentElement.lang = initial

export default i18n
