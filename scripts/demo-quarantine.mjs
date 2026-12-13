// Demo reviews for the moderator: a burst of five near-identical complaints from one network within
// 20 minutes, and one low-trust review. They are quarantined, so they stay out of every rating and out
// of the public list until a moderator approves or rejects them. Plain data, no database.

const HOSPITAL_ID = '00000000-0000-4000-8000-0000000000a1'
// Two places of Shifo klinikasi (see seed-demo.mjs).
const BURST_PLACE = { qr: '00000000-0000-4000-8000-0000000000e3', place: '00000000-0000-4000-8000-0000000000b3' }
const SINGLE_PLACE = { qr: '00000000-0000-4000-8000-0000000000e5', place: '00000000-0000-4000-8000-0000000000b5' }

const BURST_TEXTS = [
  ['uz', 'Shifoxona juda yomon, hamma xodimlar qoʻpol, hech kimga tavsiya qilmayman.', 'Хуже некуда, весь персонал грубый, никому не рекомендую', 'Bemor xodimlarning hammasi qoʻpol ekanini aytdi.', 'The patient says all the staff are rude.'],
  ['ru', 'Ужасная больница, весь персонал грубый, никому не советую.', 'Хуже некуда, весь персонал грубый, никому не рекомендую', 'Bemor xodimlarning hammasi qoʻpol ekanini aytdi.', 'The patient says all the staff are rude.'],
  ['uz', 'Juda yomon joy, xodimlar qoʻpol, hech kimga maslahat bermayman.', 'Хуже некуда, весь персонал грубый, никому не рекомендую', 'Bemor xodimlarning hammasi qoʻpol ekanini aytdi.', 'The patient says all the staff are rude.'],
  ['ru', 'Очень плохая больница, персонал грубый, не советую никому.', 'Хуже некуда, весь персонал грубый, никому не рекомендую', 'Bemor xodimlarning hammasi qoʻpol ekanini aytdi.', 'The patient says all the staff are rude.'],
  ['en', 'Terrible hospital, all the staff are rude, I do not recommend it to anyone.', 'Хуже некуда, весь персонал грубый, никому не рекомендую', 'Bemor xodimlarning hammasi qoʻpol ekanini aytdi.', 'The patient says all the staff are rude.'],
]

function analysis(language, text, title, ru, uz, en, credibility) {
  return {
    language,
    title,
    title_translations: { uz: 'Xodimlarning hammasi qoʻpol, tafsilotlarsiz', ru: title, en: 'Everyone is rude, no details' },
    summary: ru,
    translations: { uz, ru, en },
    category: 'staff_attitude',
    sentiment: -1,
    urgency: 'medium',
    credibility,
    credibility_reasons: ['vague'],
    when_text: '',
    recommended_action: 'Проверить обращения этого места за последние сутки и решить, засчитывать ли их.',
    patient_reply: 'Rahmat, fikringiz qabul qilindi.',
    is_spam: false,
    profanity: false,
    _text: text,
  }
}

/** Rows for the `feedback` table, plus the patient messages. `now` is a timestamp in ms. */
export function buildQuarantineRows(now, uuid) {
  const rows = []
  const row = (target, rating, language, transcript, a, minutesAgo, ip, reason) => {
    const { _text, ...analysisBody } = a
    const created = new Date(now - minutesAgo * 60_000).toISOString()
    return {
      id: uuid(),
      hospital_id: HOSPITAL_ID,
      qr_id: target.qr,
      place_id: target.place,
      staff_id: null,
      rating,
      language,
      transcript,
      analysis: analysisBody,
      analysis_source: 'ai',
      status: 'new',
      oath_accepted: true,
      counted: false,
      quarantined: true,
      quarantine_reason: reason,
      device_id_hash: `demo-quarantine-${uuid()}`,
      ip_hash: ip,
      created_at: created,
      updated_at: created,
      published_at: null,
    }
  }

  BURST_TEXTS.forEach(([lang, text, ru, uz, en], i) => {
    rows.push(row(BURST_PLACE, 1, lang, text, analysis(lang, text, ru, ru, uz, en, 38), 22 - i * 4, 'demo-quarantine-net', 'burst_volume,burst_same_network'))
  })
  rows.push(
    row(
      SINGLE_PLACE,
      5,
      'ru',
      'Всё прекрасно, лучшая клиника города, врачи просто супер!!!',
      {
        ...analysis('ru', '', 'Общая похвала без деталей', 'Пациент пишет, что клиника лучшая, но без подробностей.', 'Bemor klinika eng yaxshi ekanini yozdi, tafsilotlarsiz.', 'The patient says the clinic is the best, without details.', 41),
        title_translations: { uz: 'Umumiy maqtov, tafsilotlarsiz', ru: 'Общая похвала без деталей', en: 'General praise without details' },
        category: 'other',
        sentiment: 1,
        urgency: 'low',
      },
      180,
      'demo-quarantine-single',
      'low_credibility',
    ),
  )
  const messages = rows.map((r) => ({ id: uuid(), feedback_id: r.id, role: 'patient', content: r.transcript, position: 0 }))
  return { rows, messages }
}
