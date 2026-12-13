import i18n from 'i18next'

type Lang = 'uz' | 'ru' | 'en'

const RU: Record<string, string> = {
  buxoro: 'Бухара',
  'buxoro shahri': 'город Бухара',
  samarqand: 'Самарканд',
  'samarqand shahri': 'город Самарканд',
  toshkent: 'Ташкент',
  'fargʻona': 'Фергана',
  'fargʻona shahri': 'город Фергана',
  namangan: 'Наманган',
  andijon: 'Андижан',
  'yunusobod tumani': 'Юнусабадский район',
  'mirobod tumani': 'Мирабадский район',
  'ark med': 'Арк Мед',
  'salomatlik klinikasi': 'Клиника «Саломатлик»',
  'shifo klinikasi': 'Клиника «Шифо»',
  'vodiy shifo markazi': 'Центр «Водий шифо»',
  'zarafshon tibbiyot markazi': 'Медицинский центр «Зарафшан»',
  jarrohlik: 'Хирургия',
  kardiologiya: 'Кардиология',
  pediatriya: 'Педиатрия',
  qabulxona: 'Регистратура',
  stomatologiya: 'Стоматология',
  terapiya: 'Терапия',
  laboratoriya: 'Лаборатория',
  'navbat zali': 'Зал ожидания',
  'roʻyxatxona': 'Регистратура',
  kardiolog: 'Кардиолог',
  pediatr: 'Педиатр',
  stomatolog: 'Стоматолог',
  jarroh: 'Хирург',
  terapevt: 'Терапевт',
}

const EN: Record<string, string> = {
  buxoro: 'Bukhara',
  'buxoro shahri': 'Bukhara city',
  samarqand: 'Samarkand',
  'samarqand shahri': 'Samarkand city',
  toshkent: 'Tashkent',
  'fargʻona': 'Fergana',
  'fargʻona shahri': 'Fergana city',
  namangan: 'Namangan',
  andijon: 'Andijan',
  'yunusobod tumani': 'Yunusabad district',
  'mirobod tumani': 'Mirabad district',
  'salomatlik klinikasi': 'Salomatlik Clinic',
  'shifo klinikasi': 'Shifo Clinic',
  'vodiy shifo markazi': 'Vodiy Shifo Center',
  'zarafshon tibbiyot markazi': 'Zarafshan Medical Center',
  jarrohlik: 'Surgery',
  kardiologiya: 'Cardiology',
  pediatriya: 'Pediatrics',
  qabulxona: 'Reception',
  stomatologiya: 'Dentistry',
  terapiya: 'Therapy',
  laboratoriya: 'Laboratory',
  'navbat zali': 'Waiting area',
  'roʻyxatxona': 'Registry',
  kardiolog: 'Cardiologist',
  pediatr: 'Pediatrician',
  stomatolog: 'Dentist',
  jarroh: 'Surgeon',
  terapevt: 'Therapist',
}

export function localizeName(value: string | null | undefined, lang: Lang = i18n.language as Lang): string {
  const text = (value ?? '').trim()
  if (!text || lang === 'uz') return text
  const dict = lang === 'ru' ? RU : EN
  const key = text.toLowerCase().replace(/[‘’ʼ']/g, 'ʻ')
  const ward = /^(\d+)-palata$/i.exec(text)
  if (ward) return lang === 'ru' ? `Палата ${ward[1]}` : `Ward ${ward[1]}`
  return dict[key] ?? dict[text.toLowerCase()] ?? text
}

export function localizeLabel(value: string | null | undefined, lang: Lang = i18n.language as Lang): string {
  return (value ?? '')
    .split(' · ')
    .map((part) => localizeName(part, lang))
    .join(' · ')
}
