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
    reach: 'Fikringiz maskan rahbariga yetadi.',
    questions: {
      ward: 'Xona suratdagidekmi?',
      reception: 'Sizni qanday kutib olishdi?',
      queue: 'Uzoq kutyapsizmi?',
      lab: 'Basseyn ochiqmi?',
      doctor: 'Xodim qanday yordam berdi?',
      general: 'Muammo boʻldimi?',
      positive: 'Yaxshi xizmat boʻldimi?',
    },
    names: { ward: 'Xona', reception: 'Qabulxona', queue: 'Navbat', lab: 'Basseyn', doctor: 'Xodim', general: 'Umumiy', positive: 'Ijobiy' },
  },
  ru: {
    title1: 'Есть проблема?',
    title2: 'Оставьте отзыв!',
    thanks: 'Вам понравилось? Скажите спасибо!',
    aim: 'Наведите камеру телефона на код',
    orOpen: 'Или откройте:',
    steps: ['Сканируйте', 'Расскажите', 'Получите ответ'],
    anon: 'Анонимно. Регистрация не нужна.',
    reach: 'Ваш отзыв дойдёт до руководителя.',
    questions: {
      ward: 'Номер как на фото?',
      reception: 'Как вас встретили?',
      queue: 'Долго ждёте?',
      lab: 'Бассейн открыт?',
      doctor: 'Как вам помог сотрудник?',
      general: 'Есть проблема?',
      positive: 'Остались довольны?',
    },
    names: { ward: 'Номер', reception: 'Регистратура', queue: 'Очередь', lab: 'Бассейн', doctor: 'Сотрудник', general: 'Общий', positive: 'Позитивный' },
  },
  en: {
    title1: 'Had a problem?',
    title2: 'Leave your voice!',
    thanks: 'Great stay? Say thanks!',
    aim: 'Point your phone camera at the code',
    orOpen: 'Or open:',
    steps: ['Scan', 'Tell us', 'Get a reply'],
    anon: 'Anonymous. No sign-up needed.',
    reach: 'Your feedback reaches the manager.',
    questions: {
      ward: 'Does the room match the photos?',
      reception: 'How were you welcomed?',
      queue: 'Waiting too long?',
      lab: 'Is the pool open?',
      doctor: 'How did our team member help?',
      general: 'Had a problem?',
      positive: 'Happy with the service?',
    },
    names: { ward: 'Room', reception: 'Reception', queue: 'Queue', lab: 'Pool', doctor: 'Staff', general: 'General', positive: 'Positive' },
  },
}

export function templateForPlace(template: string): PosterTemplate {
  return (POSTER_TEMPLATES as readonly string[]).includes(template) ? (template as PosterTemplate) : 'general'
}

export function qrUrl(origin: string, token: string): string {
  return `${origin.replace(/\/$/, '')}/q/${token}`
}
