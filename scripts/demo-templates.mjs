export const REPLY = {
  uz: 'Rahmat! Fikringiz shifoxona rahbariyatiga yetkazildi, odatda 24 soat ichida koʻrib chiqiladi. Javobni koʻrish uchun shu QR-kodni qayta skanerlang.',
  ru: 'Спасибо! Ваш отзыв передан руководству больницы, обычно он рассматривается в течение 24 часов. Чтобы увидеть ответ, отсканируйте этот QR-код ещё раз.',
  en: 'Thank you! Your feedback was passed to the hospital management and is usually reviewed within 24 hours. Scan this QR code again to see the reply.',
}

export const TITLES = {
  'Просили деньги за лекарства': { uz: 'Dori uchun pul soʻrashdi', en: 'Asked for money for medicine' },
  'Туалет в палате не убирали два дня': { uz: 'Palatadagi hojatxona ikki kun tozalanmadi', en: 'Ward toilet not cleaned for two days' },
  'Три часа ожидания в регистратуре': { uz: 'Roʻyxatxonada uch soat kutish', en: 'Three-hour wait at reception' },
  'Грубое общение врача на приёме': { uz: 'Shifokorning qabuldagi qoʻpol muomalasi', en: 'Doctor was rude during the appointment' },
  'Холодное питание и поздний ужин': { uz: 'Sovuq ovqat va kech kechki ovqat', en: 'Cold food and a late dinner' },
  'Нужного лекарства нет в отделении': { uz: 'Kerakli dori boʻlimda yoʻq', en: 'Needed medicine not available in the ward' },
  'Медсестра не пришла на ночной вызов 40 минут': { uz: 'Hamshira tungi chaqiruvga 40 daqiqa kelmadi', en: 'Nurse did not answer the night call for 40 minutes' },
  'Не работает кондиционер в палате 305': { uz: '305-palatada konditsioner ishlamayapti', en: 'Air conditioner broken in ward 305' },
  'Потеряны результаты анализов': { uz: 'Tahlil natijalari yoʻqolgan', en: 'Test results were lost' },
  'Долгая очередь, но объяснение врача хорошее': { uz: 'Navbat uzun, lekin shifokor yaxshi tushuntirdi', en: 'Long queue, but the doctor explained well' },
  'Мало мест ожидания в коридоре': { uz: 'Koridorda kutish oʻrinlari kam', en: 'Too few waiting places in the corridor' },
  'Еда нормальная, но могла бы быть теплее': { uz: 'Ovqat yomon emas, lekin issiqroq boʻlishi kerak', en: 'Food is fine but could be warmer' },
  'Нет подробностей: «долго»': { uz: 'Tafsilotlar yoʻq: «uzoq»', en: 'No details: “took long”' },
  'Внимательная медсестра': { uz: 'Eʼtiborli hamshira', en: 'Attentive nurse' },
  'Врач подробно объяснил лечение': { uz: 'Shifokor davolashni batafsil tushuntirdi', en: 'Doctor explained the treatment in detail' },
  'Чистая палата': { uz: 'Toza palata', en: 'Clean ward' },
  'Горячее вкусное питание': { uz: 'Issiq va mazali ovqat', en: 'Hot, tasty food' },
  'Приём вовремя': { uz: 'Qabul oʻz vaqtida', en: 'Appointment on time' },
  'Спокойная и добрая медсестра': { uz: 'Xotirjam va mehribon hamshira', en: 'Calm and kind nurse' },
  'Благодарность врачам за лечение': { uz: 'Davolash uchun shifokorlarga minnatdorchilik', en: 'Thanks to the doctors for the treatment' },
  'Удобная новая палата': { uz: 'Qulay yangi palata', en: 'Comfortable new ward' },
  'Все лекарства были в наличии': { uz: 'Barcha dorilar mavjud edi', en: 'All medicines were available' },
  'Чисто, но проблема со сливом в душевой': { uz: 'Toza, lekin dushxonada suv ketishi muammosi', en: 'Clean, but the shower drain is a problem' },
}

const E = (l, r, text, cat, urg, title, ru, uz, en, action, cred = 78, when = null) => ({ l, r, text, cat, urg, title, ru, uz, en, action, cred, when })

export const NEGATIVE = [
  E('uz', 1, 'Dori-darmon uchun hamshira naqd pul soʻradi, kechasi 2-qavatda.', 'informal_payment', 'critical',
    'Просили деньги за лекарства', 'Пациент сообщает, что ночью на 2 этаже медсестра попросила наличные за лекарства.', 'Bemor kechasi 2-qavatda hamshira dori uchun naqd pul soʻraganini aytdi.', 'The patient says a nurse asked for cash for medicine at night on the 2nd floor.', 'Провести закрытую проверку ночной смены 2 этажа; не передавать жалобу заведующему отделением.', 80, 'ночью'),
  E('ru', 2, 'В 214 палате туалет не убирали два дня, запах невозможный.', 'cleanliness', 'medium',
    'Туалет в палате не убирали два дня', 'В палате 214 два дня не убирали туалет, пациенты жалуются на запах.', 'Bemorlar 214-palatadagi hojatxona ikki kun tozalanmaganini aytmoqda.', 'The toilet in ward 214 has not been cleaned for two days.', 'Проверить график уборки 2 этажа и отметить исполнение.', 84, 'последние 2 дня'),
  E('en', 2, 'Waited three hours in the queue at the reception, no seats and nobody explained the delay.', 'waiting', 'medium',
    'Три часа ожидания в регистратуре', 'Пациент ждал около трёх часов в очереди в регистратуре, мест не хватало, задержку не объяснили.', 'Bemor roʻyxatxonada taxminan uch soat kutdi, oʻrindiqlar yetmadi, kechikish tushuntirilmadi.', 'The patient waited about three hours at reception with too few seats and no explanation.', 'Добавить информирование об очереди и временные места ожидания.', 76),
  E('uz', 2, 'Doktor savolimga javob bermadi, baqirib gapirdi, kecha soat 15 da.', 'staff_attitude', 'high',
    'Грубое общение врача на приёме', 'Пациент сообщает, что вчера около 15:00 врач повысил голос и не ответил на вопросы.', 'Bemor kecha soat 15 da shifokor ovozini koʻtarib, savollarga javob bermaganini aytdi.', 'The patient says the doctor raised his voice and did not answer questions yesterday around 15:00.', 'Поговорить с врачом, уточнить ситуацию, предложить тренинг по общению.', 74, 'вчера около 15:00'),
  E('ru', 2, 'Еда холодная, суп без соли, ужин приносят в 20:30.', 'food', 'low',
    'Холодное питание и поздний ужин', 'Питание подают холодным, суп пресный, ужин приносят около 20:30.', 'Ovqat sovuq, sho‘rva tuzsiz, kechki ovqat 20:30 da keltiriladi.', 'Meals are cold, soup is bland, dinner arrives around 20:30.', 'Проверить температуру подачи и график раздачи.', 70),
  E('uz', 2, 'Kerakli dori palatada yoʻq edi, ikki marta aptekadan oʻzimiz olib keldik.', 'medicine', 'medium',
    'Нужного лекарства нет в отделении', 'Нужного лекарства не оказалось в палате, родственники дважды покупали его в аптеке сами.', 'Kerakli dori palatada boʻlmadi, yaqinlari uni ikki marta aptekadan olib kelishdi.', 'The needed medicine was not in the ward and relatives bought it from a pharmacy twice.', 'Сверить остатки препаратов и график пополнения.', 77),
  E('ru', 2, 'Медсестра ночью не пришла на вызов 40 минут, около 23:00.', 'staff_attitude', 'medium',
    'Медсестра не пришла на ночной вызов 40 минут', 'Пациент сообщает, что около 23:00 на вызов никто не пришёл 40 минут.', 'Bemor soat 23 atrofida chaqiruvga 40 daqiqa hech kim kelmaganini aytdi.', 'The patient says nobody answered the call for 40 minutes around 23:00.', 'Проверить дежурство ночной смены и работу кнопки вызова.', 72, 'около 23:00'),
  E('en', 2, 'The air conditioning in ward 305 has been broken since Monday, very hot.', 'facilities', 'low',
    'Не работает кондиционер в палате 305', 'С понедельника в палате 305 не работает кондиционер, пациентам жарко.', '305-palatada dushanbadan beri konditsioner ishlamayapti, bemorlarga issiq.', 'The air conditioner in ward 305 has not worked since Monday and patients are hot.', 'Вызвать техническую службу и дать вентиляторы на время ремонта.', 86, 'с понедельника'),
  E('ru', 1, 'Анализы потеряли, пришлось сдавать повторно и ждать ещё сутки.', 'treatment', 'high',
    'Потеряны результаты анализов', 'Пациенту пришлось пересдавать анализы из-за потери образцов, ожидание выросло на сутки.', 'Tahlillar yoʻqolgani sababli bemor qayta topshirdi va yana bir kun kutdi.', 'Samples were lost, so the patient retook the tests and waited an extra day.', 'Разобрать цепочку передачи образцов в лабораторию.', 80, 'на этой неделе'),
]

export const NEUTRAL = [
  E('uz', 3, 'Navbat uzun edi, lekin shifokor yaxshi tushuntirdi.', 'waiting', 'low',
    'Долгая очередь, но объяснение врача хорошее', 'Очередь была долгой, но врач понятно всё объяснил.', 'Navbat uzun edi, lekin shifokor yaxshi tushuntirdi.', 'The queue was long but the doctor explained things well.', 'Рассмотреть запись на время для сокращения очереди.', 75),
  E('ru', 3, 'Лечение нормальное, но в коридоре мало скамеек.', 'facilities', 'low',
    'Мало мест ожидания в коридоре', 'Лечением пациент доволен, но в коридоре не хватает скамеек.', 'Davo yaxshi, lekin koridorda oʻrindiqlar yetmaydi.', 'Treatment is fine, but there are too few benches in the corridor.', 'Добавить скамейки в коридоре.', 78),
  E('en', 3, 'Food is okay, could be warmer.', 'food', 'low',
    'Еда нормальная, но могла бы быть теплее', 'Питание приемлемое, пациент просит подавать теплее.', 'Ovqat yomon emas, lekin issiqroq boʻlishi kerak.', 'Food is acceptable; the patient asks for it to be served warmer.', 'Проверить подачу горячих блюд.', 70),
  E('ru', 3, 'Что-то не понравилось, долго.', 'waiting', 'low',
    'Нет подробностей: «долго»', 'Пациент отметил, что было долго, без подробностей.', 'Bemor uzoq boʻlganini aytdi, tafsilotlarsiz.', 'The patient said it took long, without details.', 'Подробностей нет, действий не требуется.', 45),
]

export const POSITIVE = [
  E('uz', 5, 'Hamshira juda eʼtiborli, hamma narsani sabr bilan tushuntirdi.', 'staff_attitude', 'low',
    'Внимательная медсестра', 'Пациент отмечает внимательное отношение медсестры и терпеливые объяснения.', 'Bemor hamshiraning eʼtiborli munosabati va sabrli tushuntirishlarini taʼkidladi.', 'The patient praises the nurse for attention and patient explanations.', 'Поблагодарить сотрудника.', 85),
  E('ru', 5, 'Врач подробно объяснил схему лечения, всё понятно, спасибо.', 'treatment', 'low',
    'Врач подробно объяснил лечение', 'Пациент благодарит врача за понятное объяснение схемы лечения.', 'Bemor shifokorga davolash sxemasini tushunarli izohlagani uchun minnatdorchilik bildirdi.', 'The patient thanks the doctor for a clear explanation of the treatment plan.', 'Поблагодарить врача.', 88),
  E('en', 5, 'Very clean ward, staff cleaned twice a day.', 'cleanliness', 'low',
    'Чистая палата', 'Пациент отмечает чистоту палаты и уборку дважды в день.', 'Bemor palata tozaligi va kuniga ikki marta tozalanishini taʼkidladi.', 'The patient notes a very clean ward cleaned twice a day.', 'Поблагодарить клининговую службу.', 82),
  E('uz', 4, 'Ovqat issiq va mazali edi.', 'food', 'low',
    'Горячее вкусное питание', 'Питание горячее и вкусное.', 'Ovqat issiq va mazali edi.', 'The food was hot and tasty.', 'Поблагодарить пищеблок.', 75),
  E('ru', 4, 'Приём вовремя, очередь не задержали.', 'waiting', 'low',
    'Приём вовремя', 'Приём начался вовремя, очередь не задерживали.', 'Qabul oʻz vaqtida boshlandi, navbat kechikmadi.', 'The appointment started on time and the queue was not delayed.', 'Действий не требуется.', 80),
  E('en', 4, 'The nurse stayed calm and kind when my child was scared.', 'staff_attitude', 'low',
    'Спокойная и добрая медсестра', 'Родитель отмечает спокойное и доброе отношение медсестры к напуганному ребёнку.', 'Ota-ona hamshiraning qoʻrqqan bolaga xotirjam va mehribon munosabatini taʼkidladi.', 'A parent praises the nurse who stayed calm and kind with a scared child.', 'Поблагодарить сотрудника.', 86),
  E('uz', 5, 'Davolanish yaxshi oʻtdi, rahmat shifokorlarga.', 'treatment', 'low',
    'Благодарность врачам за лечение', 'Пациент благодарит врачей за успешное лечение.', 'Bemor shifokorlarga muvaffaqiyatli davolash uchun rahmat aytdi.', 'The patient thanks the doctors for successful treatment.', 'Передать благодарность врачам.', 78),
  E('ru', 5, 'Новая палата, удобные кровати, есть розетки.', 'facilities', 'low',
    'Удобная новая палата', 'Пациент доволен новой палатой: удобные кровати и розетки.', 'Bemor yangi palatadan mamnun: qulay karavotlar va rozetkalar bor.', 'The patient likes the new ward: comfortable beds and sockets.', 'Действий не требуется.', 84),
  E('en', 5, 'All medicines were available and explained clearly.', 'medicine', 'low',
    'Все лекарства были в наличии', 'Все назначенные препараты были в наличии, пациенту их понятно объяснили.', 'Barcha dorilar mavjud edi va tushunarli izohlandi.', 'All prescribed medicines were available and clearly explained.', 'Поблагодарить фармацию.', 83),
  E('ru', 4, 'Чисто, но в душевой плохо работает слив.', 'cleanliness', 'low',
    'Чисто, но проблема со сливом в душевой', 'В целом чисто, но в душевой плохо работает слив.', 'Umuman toza, lekin dushxonada suv yaxshi ketmaydi.', 'Generally clean, but the shower drain works badly.', 'Передать в техническую службу.', 90),
]

export function analysisOf(e) {
  const t = TITLES[e.title]
  return {
    language: e.l,
    title: e.title,
    ...(t ? { title_translations: { uz: t.uz, ru: e.title, en: t.en } } : {}),
    summary: e.ru,
    translations: { uz: e.uz, ru: e.ru, en: e.en },
    category: e.cat,
    sentiment: Math.round(((e.r - 3) / 2) * 100) / 100,
    urgency: e.urg,
    credibility: e.cred,
    credibility_reasons: e.cred >= 60 ? ['specific_details'] : ['vague'],
    when_text: e.when,
    recommended_action: e.action,
    patient_reply: REPLY[e.l],
    is_spam: false,
    profanity: false,
  }
}
