export type PosterLang = 'uz' | 'ru' | 'en'

export const POSTER_TEMPLATES = ['ward', 'reception', 'queue', 'lab', 'doctor', 'general', 'positive'] as const
export type PosterTemplate = (typeof POSTER_TEMPLATES)[number]

type Copy = {
  title1: string
  title2: string

  thanks: string

  aim: string

  orOpen: string
  steps: [string, string, string]
  anon: string
  reach: string
  questions: Record<PosterTemplate, string>
  names: Record<PosterTemplate, string>
}

export const POSTER_COPY: Record<PosterLang, Copy> = {
  uz: {
    title1: 'Muammo boʻldimi?',
    title2: 'Ovoz qoldiring!',
    thanks: 'Yaxshi xizmat boʻldimi? Rahmat ayting!',
    aim: 'Telefon kamerasini kodga qarating',
    orOpen: 'Yoki oching:',
    steps: ['Skanerlang', 'Aytib bering', 'Javob oling'],
    anon: 'Anonim. Roʻyxatdan oʻtish shart emas.',
    reach: 'Fikringiz bosh shifokorga yetadi.',
    questions: {
      ward: 'Sizdan keyingilarga qulaylik yarating.',
      reception: 'Qabul qanday oʻtdi?',
      queue: 'Uzoq kutyapsizmi?',
      lab: 'Tahlil qanday oʻtdi?',
      doctor: 'Qanday qabul boʻldi?',
      general: 'Muammo boʻldimi?',
      positive: 'Yaxshi xizmat boʻldimi?',
    },
    names: { ward: 'Palata', reception: 'Qabulxona', queue: 'Navbat', lab: 'Laboratoriya', doctor: 'Shifokor', general: 'Umumiy', positive: 'Ijobiy' },
  },
  ru: {
    title1: 'Есть проблема?',
    title2: 'Оставьте отзыв!',
    thanks: 'Вам понравилось? Скажите спасибо!',
    aim: 'Наведите камеру телефона на код',
    orOpen: 'Или откройте:',
    steps: ['Сканируйте', 'Расскажите', 'Получите ответ'],
    anon: 'Анонимно. Регистрация не нужна.',
    reach: 'Ваш отзыв дойдёт до главного врача.',
    questions: {
      ward: 'Сделайте палату удобнее для тех, кто придёт после вас.',
      reception: 'Как прошёл приём?',
      queue: 'Долго ждёте?',
      lab: 'Как прошли анализы?',
      doctor: 'Как прошёл приём у врача?',
      general: 'Есть проблема?',
      positive: 'Остались довольны?',
    },
    names: { ward: 'Палата', reception: 'Регистратура', queue: 'Очередь', lab: 'Лаборатория', doctor: 'Врач', general: 'Общий', positive: 'Позитивный' },
  },
  en: {
    title1: 'Had a problem?',
    title2: 'Leave your voice!',
    thanks: 'Great care? Say thanks!',
    aim: 'Point your phone camera at the code',
    orOpen: 'Or open:',
    steps: ['Scan', 'Tell us', 'Get a reply'],
    anon: 'Anonymous. No sign-up needed.',
    reach: 'Your feedback reaches the head doctor.',
    questions: {
      ward: 'Make it easier for the patients who come after you.',
      reception: 'How was the reception?',
      queue: 'Waiting too long?',
      lab: 'How was your test?',
      doctor: 'How was your appointment?',
      general: 'Had a problem?',
      positive: 'Happy with the service?',
    },
    names: { ward: 'Ward', reception: 'Reception', queue: 'Queue', lab: 'Lab', doctor: 'Doctor', general: 'General', positive: 'Positive' },
  },
}

export function templateForPlace(template: string): PosterTemplate {
  return (POSTER_TEMPLATES as readonly string[]).includes(template) ? (template as PosterTemplate) : 'general'
}

export function qrUrl(origin: string, token: string): string {
  return `${origin.replace(/\/$/, '')}/q/${token}`
}
