import type { LegalLang } from './config'

export type LegalSection = { h: string; p: string[] }
export type LegalDoc = { title: string; lead: string; sections: LegalSection[] }
export type LegalKind = 'privacy' | 'terms' | 'rules'

export const LEGAL_KINDS: LegalKind[] = ['privacy', 'terms', 'rules']

const ru: Record<LegalKind, LegalDoc> = {
  privacy: {
    title: 'Политика конфиденциальности',
    lead: 'Здесь мы объясняем, какие данные собирает Sayro, зачем они нужны и какие права у вас есть. Для отзыва не нужны ни имя, ни телефон.',
    sections: [
      { h: '1. Кто мы', p: ['Sayro — сервис анонимных отзывов о загородных местах отдыха Ташкентской области: базах отдыха, пансионатах и гостевых домах. Сейчас он работает как пилотный проект. Оператор данных — команда Sayro.'] },
      {
        h: '2. Какие данные мы получаем',
        p: [
          'Содержание отзыва: оценка от 1 до 5, ваш текст или голос, ответы в чате с ИИ, выбранное место, язык и время отправки.',
          'Технические данные для защиты от накруток: случайный идентификатор устройства (он остаётся в вашем браузере, а на сервере хранится только его необратимый хеш), хеш IP-адреса и метка времени.',
          'Проверка визита: действующий QR-код, расстояние до места, которое сообщает телефон, и факт съёмки в камере приложения. Маршрут мы не храним — только «в радиусе или нет».',
          'Данные владельцев и сотрудников мест: email, роль, место и контакт для связи.',
          'Данные заявки места: название, контактное лицо, телефон или email и сообщение.',
        ],
      },
      {
        h: '3. Чего мы не собираем',
        p: [
          'Мы не просим имя, телефон, email, паспортные данные и не отслеживаем ваше местоположение. Проверка визита сравнивает телефон с местом в радиусе около 300 метров и не показывает нам, где вы находитесь.',
          'Если вы всё же напишете личные данные в тексте, мы автоматически вырезаем телефоны и email, но полное удаление гарантировать не можем. Не пишите чужие персональные данные.',
        ],
      },
      {
        h: '4. Зачем мы используем данные',
        p: [
          'Чтобы показать отзыв на странице места, посчитать Trust Score и Reality Gap, защитить сервис от накруток и выполнить требования закона.',
          'Основание: ваше согласие (вы даёте его, отправляя отзыв), наш законный интерес в защите сервиса, а для мест — договор об использовании сервиса. Мы не продаём данные и не используем их для рекламы.',
        ],
      },
      {
        h: '5. Как работает ИИ',
        p: [
          'Текст отзыва обрабатывают модели ИИ: Anthropic Claude, запасной вариант — Google Gemini. Они задают уточняющий вопрос, делают нейтральный пересказ, определяют тему и оценивают достоверность. В ИИ не передаются имена сотрудников, ваши идентификаторы и IP-адрес.',
          'ИИ может ошибаться. Поэтому пересказ вы подтверждаете сами, а оценка достоверности влияет только на то, попадёт ли отзыв в рейтинг. Решений о конкретных людях ИИ не принимает.',
          'Голос распознаёт сервис VoiceLab (запасной вариант — Google). Аудио мы не сохраняем.',
        ],
      },
      {
        h: '6. Кто видит ваш отзыв',
        p: [
          'Владелец места и его менеджер видят пересказ, оценку и тему, но не исходный текст и не ваш идентификатор.',
          'На публичной странице места отзыв появляется как нейтральный пересказ, без имён и без обвинений в преступлениях.',
          'Сотрудники Sayro технически имеют доступ к базе данных. К исходному тексту они обращаются только при расследовании злоупотреблений или по законному требованию.',
        ],
      },
      {
        h: '7. Анонимность и её границы',
        p: [
          'Мы не знаем, кто вы. Но абсолютной анонимности нет: по необычным подробностям в тексте человека иногда можно узнать. Поэтому мы советуем писать о ситуации, а не о людях.',
          'Мы не пытаемся вас вычислить и запрещаем это местам. По законному запросу мы можем передать только то, что у нас есть, — технические хеши без имени.',
        ],
      },
      {
        h: '8. Кому мы передаём данные',
        p: [
          'Мы пользуемся такими поставщиками: Supabase (база данных, Франкфурт), Cloudflare (хостинг и защита от ботов, включая Turnstile, который может использовать собственные cookie), Anthropic и Google (ИИ), VoiceLab (распознавание голоса), Open-Meteo (погода по координатам места; ключ не нужен).',
          'Передача происходит только в объёме, нужном для работы сервиса. Других получателей, кроме требований закона, нет.',
        ],
      },
      {
        h: '9. Где хранятся данные',
        p: [
          'Сейчас сервис работает в пилотном режиме на серверах за пределами Узбекистана. Для постоянной работы персональные данные граждан Узбекистана будут храниться в базах на территории Узбекистана в соответствии с Законом «О персональных данных».',
        ],
      },
      {
        h: '10. Сроки хранения',
        p: [
          'Отзывы хранятся, пока работает сервис и место ими пользуется, чтобы вести статистику.',
          'Удалённый отзыв скрывается сразу и стирается окончательно через 30 дней.',
          'Технические записи для лимитов хранятся 2 суток. Заявки мест хранятся, пока нужны для связи. Аккаунты сотрудников мест — пока у них есть доступ.',
        ],
      },
      {
        h: '11. Ваши права',
        p: [
          'Вы вправе знать, какие данные мы храним, просить исправить или удалить их и отозвать согласие.',
          'Свой отзыв можно изменить или удалить в течение 24 часов с того же устройства: отсканируйте QR-код ещё раз и откройте «Мои отзывы». Позже или с другого устройства напишите нам с описанием отзыва.',
          'Если вы недовольны нашим ответом, вы вправе обратиться в уполномоченный государственный орган по защите персональных данных.',
        ],
      },
      {
        h: '12. Как мы защищаем данные',
        p: [
          'Передача данных идёт по защищённому каналу (HTTPS). Доступ разграничен по ролям. Идентификаторы хранятся только в виде хешей. Действуют ограничения частоты и обнаружение подозрительных всплесков.',
          'Если произойдёт утечка, мы сообщим тем, кого можно известить, и уполномоченному органу в сроки, установленные законом.',
        ],
      },
      {
        h: '13. Cookie и хранилище браузера',
        p: [
          'Мы не используем рекламные и отслеживающие cookie. В вашем браузере хранятся: случайный идентификатор устройства (чтобы вы могли изменить или удалить отзыв и чтобы работали лимиты), язык, тема оформления и места, где вы недавно сканировали QR-код (7 дней).',
          'Если вы очистите данные браузера, вы потеряете доступ к своим отзывам. Это цена анонимности.',
        ],
      },
      { h: '14. Дети', p: ['Если вам нет 18 лет, оставляйте отзыв вместе с родителями или законными представителями.'] },
      { h: '15. Изменения', p: ['Мы можем обновлять эту политику. Дата последнего обновления указана вверху страницы. Существенные изменения мы покажем на сайте.'] },
    ],
  },
  terms: {
    title: 'Условия использования',
    lead: 'Пользуясь Sayro, вы принимаете эти условия. Они касаются гостей, владельцев мест и посетителей сайта.',
    sections: [
      {
        h: '1. О сервисе',
        p: [
          'Sayro собирает отзывы гостей о загородных местах отдыха и показывает их на странице места вместе с Trust Score и Reality Gap.',
          'Sayro — не система бронирования, не туроператор и не экстренная служба. Условия проживания вы согласуете с местом напрямую.',
        ],
      },
      {
        h: '2. Кто может пользоваться',
        p: [
          'Отзыв может оставить человек, который сам был в месте, либо его родственник или законный представитель. С 18 лет — самостоятельно, младше — вместе с родителями.',
          'Кабинетом места пользуются только сотрудники, которым выдан доступ.',
        ],
      },
      {
        h: '3. Как проверяется отзыв',
        p: [
          'Отзыв засчитывается, если пройдены проверки: действующий QR-код на месте, телефон в радиусе около 300 метров и живое фото из камеры приложения. Без QR-кода отзыв можно отправить из дома, но он помечается как непроверенный и не попадает в Trust Score.',
        ],
      },
      {
        h: '4. Оценки',
        p: [
          'Trust Score — от 0 до 10 по засчитанным отзывам. Reality Gap — насколько объявление расходится с тем, что гости нашли сегодня.',
          'Оценки считаются одинаково для всех мест. Подписка и реклама на них не влияют.',
        ],
      },
      {
        h: '5. Что нельзя',
        p: ['Клевета, оскорбления, угрозы, чужие персональные данные, реклама, отзывы за вознаграждение, отзывы о месте, где вы не были. Полные правила — в «Правилах отзывов».'],
      },
      {
        h: '6. Тарифы для мест',
        p: [
          'Гостям сервис бесплатен. Место платит от 350 000 сум в месяц за страницу, вращающийся QR и ответы на отзывы; при брони через Sayro — 8% от подтверждённой брони.',
          'Рекламное размещение помечено и не меняет ни Trust Score, ни Reality Gap.',
        ],
      },
      {
        h: '7. Ответственность',
        p: [
          'Мы не проверяем факты в отзывах и не выступаем судьёй между гостем и местом. Сервис предоставляется «как есть».',
          'Мы можем скрыть отзыв, нарушающий правила, и ограничить доступ при злоупотреблениях.',
        ],
      },
      { h: '8. Изменения', p: ['Мы можем обновлять эти условия. Дата последнего обновления указана вверху страницы.'] },
    ],
  },
  rules: {
    title: 'Правила отзывов',
    lead: 'Отзыв должен помогать гостю выбрать место, а месту — стать лучше. Эти правила защищают и гостей, и сотрудников мест.',
    sections: [
      {
        h: '1. О чём писать',
        p: ['О том, что вы видели сами: номер, бассейн, дорога, еда, сервис, соответствие фотографиям.', 'Пишите о ситуации, а не о людях. Не называйте сотрудников по именам.'],
      },
      {
        h: '2. Что мы проверяем',
        p: ['Каждый отзыв проходит проверки: QR-код на месте, GPS, живое фото и лимит на устройство.', 'ИИ делает нейтральный пересказ и оценивает достоверность; вы подтверждаете пересказ перед отправкой.'],
      },
      {
        h: '3. Что запрещено',
        p: [
          'Заведомо ложные сведения, оскорбления и угрозы, чужие персональные данные, реклама и ссылки, призывы к травле.',
          'Отзыв от чужого имени, отзыв о месте, где вы не были, отзыв за вознаграждение или по просьбе конкурента. Повторные отзывы об одном визите.',
        ],
      },
      {
        h: '4. Флаги и карантин',
        p: [
          'Всплески одинаковых отзывов, скопированный текст и явные накрутки попадают в карантин: они не влияют на Trust Score, пока модератор не примет решение.',
          'Рядом с таким отзывом виден флаг «подозрительный» — чтобы вы знали, чему не стоит верить.',
        ],
      },
      {
        h: '5. Как место может ответить',
        p: ['Место может ответить на отзыв. Ответ виден на странице рядом с отзывом. Спорные случаи разбирает модерация Sayro.'],
      },
      {
        h: '6. Права автора',
        p: [
          'Авторство остаётся за вами. Вы даёте Sayro право обрабатывать, переводить, кратко пересказывать и показывать отзыв на странице места, пока он не удалён.',
          'Свой отзыв можно изменить или удалить в течение 24 часов с того же устройства.',
        ],
      },
      {
        h: '7. Как мы применяем правила',
        p: ['Мы можем отклонить отзыв, скрыть его или ограничить доступ. Решение можно оспорить письмом на sayro.uzb@gmail.com.', 'Мы не удаляем отзывы по просьбе места и не продаём удаление.'],
      },
    ],
  },
}

const en: Record<LegalKind, LegalDoc> = {
  privacy: {
    title: 'Privacy Policy',
    lead: 'Here we explain what data Sayro collects, why it is needed and what rights you have. A review needs neither your name nor your phone number.',
    sections: [
      { h: '1. Who we are', p: ['Sayro is a service for anonymous reviews of countryside places to stay around Tashkent: resorts, guest houses and cottages. It runs as a pilot project. The data operator is the Sayro team.'] },
      {
        h: '2. What we collect',
        p: [
          'The review itself: a rating from 1 to 5, your text or voice, answers in the AI chat, the place, the language and the time of sending.',
          'Technical data that protects against manipulation: a random device identifier (kept in your browser; the server stores only its irreversible hash), a hash of your IP address and a timestamp.',
          'Visit checks: the live QR code, the distance your phone reports to the place and the fact that a photo was taken in the app camera. We do not store a route — only “inside the radius or not”.',
          'Venue owners and staff: email, role, place and a contact.',
          'Venue requests: the name, the contact person, phone or email and the message.',
        ],
      },
      {
        h: '3. What we never collect',
        p: [
          'We do not ask for your name, phone, email or passport data, and we do not track your location. The visit check compares your phone with the place within roughly 300 metres and never shows us where you are.',
          'If you type personal data into the text, we strip phone numbers and emails automatically, but we cannot guarantee full removal. Do not write other people’s personal data.',
        ],
      },
      {
        h: '4. Why we use it',
        p: [
          'To show the review on the place page, to calculate the Trust Score and the Reality Gap, to protect the service from manipulation and to meet legal requirements.',
          'Basis: your consent (given when you send a review), our legitimate interest in protecting the service and, for venues, the agreement to use the service. We do not sell data and do not use it for advertising.',
        ],
      },
      {
        h: '5. How the AI works',
        p: [
          'AI models process the review text: Anthropic Claude, with Google Gemini as a fallback. They ask a clarifying question, write a neutral summary, pick the topic and score credibility. Staff names, your identifiers and your IP address are never sent to the AI.',
          'AI can be wrong. You confirm the summary before sending, and credibility only decides whether the review counts towards the score. The AI makes no decisions about individual people.',
          'Voice is transcribed by VoiceLab (Google as a fallback). We do not keep the audio.',
        ],
      },
      {
        h: '6. Who sees your review',
        p: [
          'The venue owner and manager see the summary, the rating and the topic, but never the original text or your identifier.',
          'On the public place page the review appears as a neutral summary, without names and without accusations of crimes.',
          'Sayro staff can technically access the database. They open the original text only when investigating abuse or on a lawful request.',
        ],
      },
      {
        h: '7. Anonymity and its limits',
        p: [
          'We do not know who you are. But anonymity is never absolute: unusual details in the text can point to a person. So we advise writing about the situation, not about people.',
          'We do not try to identify you and we forbid venues from doing so. On a lawful request we can only hand over what we have — technical hashes without a name.',
        ],
      },
      {
        h: '8. Who we share with',
        p: [
          'Providers: Supabase (database, Frankfurt), Cloudflare (hosting and bot protection, including Turnstile, which may use its own cookies), Anthropic and Google (AI), VoiceLab (voice), Open-Meteo (weather for the place coordinates; no key).',
          'Sharing is limited to what the service needs. There are no other recipients apart from legal requirements.',
        ],
      },
      {
        h: '9. Where data lives',
        p: ['The pilot runs on servers outside Uzbekistan. For permanent operation, personal data of Uzbekistan citizens will be stored in databases on the territory of Uzbekistan in line with the Law “On Personal Data”.'],
      },
      {
        h: '10. Retention',
        p: [
          'Reviews are kept while the service runs and the venue uses them, so statistics can be maintained.',
          'A deleted review is hidden at once and erased for good after 30 days.',
          'Rate-limit records — 2 days. Venue requests — while needed for contact. Venue staff accounts — while they have access.',
        ],
      },
      {
        h: '11. Your rights',
        p: [
          'You may ask what we store, ask us to correct or delete it, and withdraw consent.',
          'You can edit or delete your review within 24 hours from the same device: scan the QR code again and open “My reviews”. Later, or from another device, write to us with a description of the review.',
          'If you are unhappy with our answer, you may contact the authority that protects personal data.',
        ],
      },
      {
        h: '12. How we protect it',
        p: [
          'Traffic runs over HTTPS. Access is role-based. Identifiers are stored only as hashes. Rate limits and burst detection are in place.',
          'If a breach happens, we notify everyone we can and the authority within the deadlines the law sets.',
        ],
      },
      {
        h: '13. Cookies and browser storage',
        p: [
          'No advertising or tracking cookies. Your browser keeps: a random device identifier (so you can edit or delete a review and so limits work), the language, the theme and the places you scanned recently (7 days).',
          'If you clear browser data, you lose access to your own reviews. That is the price of anonymity.',
        ],
      },
      { h: '14. Children', p: ['If you are under 18, leave a review together with a parent or legal guardian.'] },
      { h: '15. Changes', p: ['We may update this policy. The date at the top is the last update. Significant changes are announced on the site.'] },
    ],
  },
  terms: {
    title: 'Terms of Use',
    lead: 'By using Sayro you accept these terms. They cover guests, venue owners and site visitors.',
    sections: [
      {
        h: '1. About the service',
        p: [
          'Sayro collects guest reviews about countryside places to stay and shows them on the place page together with the Trust Score and the Reality Gap.',
          'Sayro is not a booking system, a tour operator or an emergency service. Your stay is agreed with the venue directly.',
        ],
      },
      {
        h: '2. Who can use it',
        p: [
          'Anyone who has been to the place, or their relative or legal representative, can leave a review. From 18 you can do it yourself; younger, together with a parent.',
          'The venue cabinet is used only by staff who were given access.',
        ],
      },
      {
        h: '3. How a review is checked',
        p: ['A review counts when the checks pass: a live QR code at the place, the phone within about 300 metres and a live photo from the app camera. Without a QR code you can send a review from home, but it is marked unverified and does not enter the Trust Score.'],
      },
      {
        h: '4. Scores',
        p: [
          'Trust Score — 0 to 10 from counted reviews. Reality Gap — how far the listing is from what guests found today.',
          'Both are calculated the same way for every venue. A subscription or a promotion never changes them.',
        ],
      },
      {
        h: '5. What is not allowed',
        p: ['Defamation, insults, threats, other people’s personal data, advertising, reviews written for a reward, reviews of places you have not visited. The full list is in the Review Rules.'],
      },
      {
        h: '6. Venue pricing',
        p: [
          'The service is free for guests. A venue pays from 350 000 UZS a month for its page, the rotating QR code and replies to reviews; a booking made through Sayro costs 8% of the confirmed booking.',
          'A promoted slot is labelled and changes neither the Trust Score nor the Reality Gap.',
        ],
      },
      {
        h: '7. Liability',
        p: [
          'We do not verify facts in reviews and we are not a judge between a guest and a venue. The service is provided “as is”.',
          'We may hide a review that breaks the rules and restrict access in case of abuse.',
        ],
      },
      { h: '8. Changes', p: ['We may update these terms. The date at the top shows the last update.'] },
    ],
  },
  rules: {
    title: 'Review Rules',
    lead: 'A review should help a guest choose a place and help the place get better. These rules protect both guests and venue staff.',
    sections: [
      {
        h: '1. What to write about',
        p: ['What you saw yourself: the room, the pool, the road, the food, the service, whether it matched the photos.', 'Write about the situation, not about people. Do not name staff members.'],
      },
      {
        h: '2. What we check',
        p: ['Every review goes through checks: the QR code at the place, GPS, a live photo and a per-device limit.', 'AI writes a neutral summary and scores credibility; you confirm the summary before sending.'],
      },
      {
        h: '3. What is forbidden',
        p: [
          'False claims, insults and threats, other people’s personal data, advertising and links, calls to harass anyone.',
          'A review in someone else’s name, a review of a place you have not visited, a review for a reward or at a competitor’s request. Repeat reviews of one visit.',
        ],
      },
      {
        h: '4. Flags and quarantine',
        p: [
          'Bursts of identical reviews, copied text and obvious manipulation go to quarantine: they do not affect the Trust Score until a moderator decides.',
          'Such a review carries a “suspicious” flag, so you can see what not to trust.',
        ],
      },
      {
        h: '5. How a venue can reply',
        p: ['A venue can reply to a review. The reply appears next to the review on the page. Sayro moderation handles disputes.'],
      },
      {
        h: '6. Your rights as the author',
        p: [
          'You remain the author. You grant Sayro the right to process, translate, summarise and show the review on the place page until it is deleted.',
          'You can edit or delete your review within 24 hours from the same device.',
        ],
      },
      {
        h: '7. How we apply the rules',
        p: ['We may reject a review, hide it or restrict access. You can dispute a decision by writing to sayro.uzb@gmail.com.', 'We never delete reviews at a venue’s request and we do not sell deletion.'],
      },
    ],
  },
}

const uz: Record<LegalKind, LegalDoc> = {
  privacy: {
    title: 'Maxfiylik siyosati',
    lead: 'Bu yerda Sayro qanday maʼlumot yigʻishi, nima uchun kerakligi va qanday huquqlaringiz borligini tushuntiramiz. Fikr qoldirish uchun ism ham, telefon ham kerak emas.',
    sections: [
      { h: '1. Biz kimmiz', p: ['Sayro — Toshkent viloyatidagi dam olish maskanlari: dam olish uylari, pansionatlar va mehmon uylari haqida anonim fikrlar servisi. Hozir pilot loyiha sifatida ishlaydi. Maʼlumot operatori — Sayro jamoasi.'] },
      {
        h: '2. Qanday maʼlumot olamiz',
        p: [
          'Fikr mazmuni: 1 dan 5 gacha baho, matn yoki ovoz, AI bilan suhbatdagi javoblar, tanlangan joy, til va yuborilgan vaqt.',
          'Qalbakilashtirishdan himoya uchun texnik maʼlumotlar: qurilmaning tasodifiy identifikatori (u brauzeringizda qoladi, serverda faqat qaytarilmas xeshi saqlanadi), IP-manzil xeshi va vaqt belgisi.',
          'Tashrifni tekshirish: amaldagi QR-kod, telefon xabar qilgan joygacha masofa va ilova kamerasida suratga olish fakti. Marshrutni saqlamaymiz — faqat «radiusda yoki yoʻq».',
          'Joy egalari va xodimlari: email, rol, joy va aloqa uchun kontakt.',
          'Joy arizasi: nomi, aloqa qiluvchi shaxs, telefon yoki email va xabar.',
        ],
      },
      {
        h: '3. Nimani yigʻmaymiz',
        p: [
          'Ism, telefon, email, pasport maʼlumotlarini soʻramaymiz va joylashuvingizni kuzatmaymiz. Tashrif tekshiruvi telefoningizni joy bilan taxminan 300 metr radiusda solishtiradi va qayerdaligingizni koʻrsatmaydi.',
          'Agar matnga shaxsiy maʼlumot yozsangiz, telefon va emaillarni avtomatik olib tashlaymiz, lekin toʻliq oʻchirishga kafolat bermaymiz. Begona shaxsiy maʼlumotlarni yozmang.',
        ],
      },
      {
        h: '4. Nima uchun ishlatamiz',
        p: [
          'Fikrni joy sahifasida koʻrsatish, Ishonch balli va Haqiqat farqini hisoblash, servisni qalbakilashtirishdan himoya qilish va qonun talablarini bajarish uchun.',
          'Asos: sizning roziligingiz (fikr yuborish bilan berasiz), servisni himoya qilishdagi qonuniy manfaatimiz, joylar uchun esa servisdan foydalanish shartnomasi. Maʼlumotlarni sotmaymiz va reklama uchun ishlatmaymiz.',
        ],
      },
      {
        h: '5. AI qanday ishlaydi',
        p: [
          'Fikr matnini AI modellari qayta ishlaydi: Anthropic Claude, zaxira variant — Google Gemini. Ular aniqlashtiruvchi savol beradi, neytral bayon yozadi, mavzuni aniqlaydi va ishonchlilikni baholaydi. AI ga xodimlarning ismlari, sizning identifikatorlaringiz va IP-manzil uzatilmaydi.',
          'AI xato qilishi mumkin. Shuning uchun bayonni oʻzingiz tasdiqlaysiz, ishonchlilik bahosi esa faqat fikr reytingga kirishini belgilaydi. AI aniq shaxslar haqida qaror qabul qilmaydi.',
          'Ovozni VoiceLab servisi taniydi (zaxira — Google). Audioni saqlamaymiz.',
        ],
      },
      {
        h: '6. Fikringizni kim koʻradi',
        p: [
          'Joy egasi va menejeri bayon, baho va mavzuni koʻradi, lekin asl matnni va sizning identifikatoringizni koʻrmaydi.',
          'Ommaviy joy sahifasida fikr neytral bayon sifatida chiqadi: ismlarsiz va jinoyat haqidagi ayblovlarsiz.',
          'Sayro xodimlari texnik jihatdan bazaga kira oladi. Asl matnga faqat suiisteʼmollikni tekshirishda yoki qonuniy talab boʻyicha murojaat qiladi.',
        ],
      },
      {
        h: '7. Anonimlik va uning chegaralari',
        p: [
          'Biz sizni tanimaymiz. Lekin mutlaq anonimlik yoʻq: matndagi noodatiy tafsilotlar orqali odamni taxmin qilish mumkin. Shuning uchun odamlar haqida emas, vaziyat haqida yozishni maslahat beramiz.',
          'Biz sizni aniqlashga urinmaymiz va joylarga buni taqiqlaymiz. Qonuniy soʻrov boʻyicha faqat bor narsani — ismsiz texnik xeshlarni — berishimiz mumkin.',
        ],
      },
      {
        h: '8. Kimga beramiz',
        p: [
          'Provayderlar: Supabase (maʼlumotlar bazasi, Frankfurt), Cloudflare (xosting va botlardan himoya, jumladan Turnstile oʻz cookieʼlaridan foydalanishi mumkin), Anthropic va Google (AI), VoiceLab (ovozni aniqlash), Open-Meteo (joy koordinatalari boʻyicha ob-havo; kalit kerak emas).',
          'Uzatish faqat servis ishlashi uchun zarur hajmda boʻladi. Qonun talablaridan boshqa qabul qiluvchilar yoʻq.',
        ],
      },
      {
        h: '9. Maʼlumot qayerda saqlanadi',
        p: ['Hozir servis pilot rejimida Oʻzbekistondan tashqaridagi serverlarda ishlaydi. Doimiy ish uchun Oʻzbekiston fuqarolarining shaxsiy maʼlumotlari «Shaxsiy maʼlumotlar toʻgʻrisida»gi qonunga muvofiq Oʻzbekiston hududidagi bazalarda saqlanadi.'],
      },
      {
        h: '10. Saqlash muddatlari',
        p: [
          'Fikrlar servis ishlayotgan va joy ulardan foydalanayotgan davrda statistika uchun saqlanadi.',
          'Oʻchirilgan fikr darhol yashiriladi va 30 kundan keyin butunlay oʻchiriladi.',
          'Limitlar uchun texnik yozuvlar — 2 sutka. Joy arizalari — aloqa uchun kerak boʻlguncha. Joy xodimlari akkauntlari — kirish huquqi bor ekan.',
        ],
      },
      {
        h: '11. Sizning huquqlaringiz',
        p: [
          'Qanday maʼlumot saqlashimizni bilish, ularni tuzatish yoki oʻchirishni soʻrash va rozilikni qaytarib olish huquqingiz bor.',
          'Fikringizni 24 soat ichida oʻsha qurilmadan oʻzgartirish yoki oʻchirish mumkin: QR-kodni yana skanerlab, «Fikrlarim» boʻlimini oching. Keyinroq yoki boshqa qurilmadan bizga fikr tavsifi bilan yozing.',
          'Javobimizdan norozi boʻlsangiz, shaxsiy maʼlumotlarni himoya qiluvchi vakolatli davlat organiga murojaat qilishingiz mumkin.',
        ],
      },
      {
        h: '12. Qanday himoya qilamiz',
        p: [
          'Maʼlumotlar HTTPS orqali uzatiladi. Kirish rollar boʻyicha cheklangan. Identifikatorlar faqat xesh sifatida saqlanadi. Chastota limitlari va shubhali oqimlarni aniqlash ishlaydi.',
          'Maʼlumot oshkor boʻlsa, xabar berish mumkin boʻlganlarga va vakolatli organga qonunda belgilangan muddatda xabar beramiz.',
        ],
      },
      {
        h: '13. Cookie va brauzer xotirasi',
        p: [
          'Reklama va kuzatuv cookieʼlari yoʻq. Brauzerda saqlanadi: qurilmaning tasodifiy identifikatori (fikrni oʻzgartirish yoki oʻchirish va limitlar ishlashi uchun), til, mavzu va yaqinda QR skanerlagan joylar (7 kun).',
          'Brauzer maʼlumotlarini tozalasangiz, oʻz fikrlaringizga kirish yoʻqoladi. Bu anonimlikning narxi.',
        ],
      },
      { h: '14. Bolalar', p: ['Agar 18 yoshga toʻlmagan boʻlsangiz, fikrni ota-onangiz yoki qonuniy vakilingiz bilan qoldiring.'] },
      { h: '15. Oʻzgarishlar', p: ['Siyosatni yangilashimiz mumkin. Oxirgi yangilanish sanasi sahifa tepasida. Muhim oʻzgarishlarni saytda koʻrsatamiz.'] },
    ],
  },
  terms: {
    title: 'Foydalanish shartlari',
    lead: 'Sayro dan foydalanib, ushbu shartlarni qabul qilasiz. Ular mehmonlar, joy egalari va sayt tashrif buyuruvchilariga tegishli.',
    sections: [
      {
        h: '1. Servis haqida',
        p: [
          'Sayro mehmonlarning dam olish maskanlari haqidagi fikrlarini yigʻadi va ularni joy sahifasida Ishonch balli va Haqiqat farqi bilan koʻrsatadi.',
          'Sayro — bron tizimi, turoperator yoki tezkor xizmat emas. Yashash shartlarini joy bilan bevosita kelishasiz.',
        ],
      },
      {
        h: '2. Kim foydalanishi mumkin',
        p: [
          'Fikrni joyda oʻzi boʻlgan odam yoki uning qarindoshi yoki qonuniy vakili qoldirishi mumkin. 18 yoshdan katta boʻlsangiz — mustaqil, kichik boʻlsangiz — ota-onangiz bilan.',
          'Joy kabinetidan faqat ruxsat berilgan xodimlar foydalanadi.',
        ],
      },
      {
        h: '3. Fikr qanday tekshiriladi',
        p: ['Fikr hisobga olinadi, agar tekshiruvlar oʻtgan boʻlsa: joydagi amaldagi QR-kod, telefon taxminan 300 metr radiusda va ilova kamerasidan olingan jonli surat. QR-kodsiz fikrni uydan yuborish mumkin, lekin u tasdiqlanmagan deb belgilanadi va Ishonch balliga kirmaydi.'],
      },
      {
        h: '4. Baholar',
        p: [
          'Ishonch balli — hisobga olingan fikrlar boʻyicha 0 dan 10 gacha. Haqiqat farqi — eʼlon mehmonlar bugun koʻrgan narsadan qanchalik farq qilishi.',
          'Baholar barcha joylar uchun bir xil hisoblanadi. Obuna va reklama ularga taʼsir qilmaydi.',
        ],
      },
      {
        h: '5. Nima mumkin emas',
        p: ['Tuhmat, haqorat, tahdid, begona shaxsiy maʼlumotlar, reklama, haq evaziga yozilgan fikrlar, bormagan joyingiz haqidagi fikrlar. Toʻliq qoidalar — «Fikr qoidalari»da.'],
      },
      {
        h: '6. Joylar uchun tariflar',
        p: [
          'Mehmonlar uchun servis bepul. Joy sahifa, aylanuvchi QR va fikrlarga javob uchun oyiga 350 000 soʻmdan toʻlaydi; Sayro orqali bron boʻlsa — tasdiqlangan bronning 8%.',
          'Reklama sifatida koʻrsatilgan joy belgilanadi va na Ishonch ballini, na Haqiqat farqini oʻzgartirmaydi.',
        ],
      },
      {
        h: '7. Javobgarlik',
        p: [
          'Fikrlardagi faktlarni tekshirmaymiz va mehmon bilan joy oʻrtasida hakam boʻlmaymiz. Servis «boricha» taqdim etiladi.',
          'Qoidalarni buzgan fikrni yashirishimiz va suiisteʼmollikda kirishni cheklashimiz mumkin.',
        ],
      },
      { h: '8. Oʻzgarishlar', p: ['Shartlarni yangilashimiz mumkin. Oxirgi yangilanish sanasi sahifa tepasida.'] },
    ],
  },
  rules: {
    title: 'Fikr qoidalari',
    lead: 'Fikr mehmonga joy tanlashda yordam bersin, joy esa yaxshilansin. Bu qoidalar ham mehmonlarni, ham joy xodimlarini himoya qiladi.',
    sections: [
      {
        h: '1. Nima haqida yozish',
        p: ['Oʻzingiz koʻrgan narsa haqida: xona, basseyn, yoʻl, ovqat, xizmat, suratlarga mosligi.', 'Odamlar haqida emas, vaziyat haqida yozing. Xodimlarni ismlari bilan atamang.'],
      },
      {
        h: '2. Nimani tekshiramiz',
        p: ['Har bir fikr tekshiruvlardan oʻtadi: joydagi QR-kod, GPS, jonli surat va qurilma uchun limit.', 'AI neytral bayon yozadi va ishonchlilikni baholaydi; yuborishdan oldin bayonni oʻzingiz tasdiqlaysiz.'],
      },
      {
        h: '3. Nima taqiqlanadi',
        p: [
          'Yolgʻon maʼlumot, haqorat va tahdid, begona shaxsiy maʼlumotlar, reklama va havolalar, taʼqibga chaqiriqlar.',
          'Boshqa odam nomidan fikr, bormagan joyingiz haqidagi fikr, haq evaziga yoki raqib iltimosiga koʻra yozilgan fikr. Bir tashrif haqida takroriy fikrlar.',
        ],
      },
      {
        h: '4. Belgilar va karantin',
        p: [
          'Bir xil fikrlarning oqimi, koʻchirilgan matn va aniq qalbakilashtirish karantinga tushadi: moderator qaror qilmaguncha Ishonch balliga taʼsir qilmaydi.',
          'Bunday fikr yonida «shubhali» belgisi koʻrinadi — nimaga ishonmaslik kerakligini bilib olasiz.',
        ],
      },
      {
        h: '5. Joy qanday javob beradi',
        p: ['Joy fikrga javob berishi mumkin. Javob sahifada fikr yonida koʻrinadi. Bahsli holatlarni Sayro moderatsiyasi koʻrib chiqadi.'],
      },
      {
        h: '6. Muallif huquqlari',
        p: [
          'Mualliflik sizda qoladi. Fikr oʻchirilmaguncha Sayro ga uni qayta ishlash, tarjima qilish, qisqa bayon qilish va joy sahifasida koʻrsatish huquqini berasiz.',
          'Fikringizni 24 soat ichida oʻsha qurilmadan oʻzgartirish yoki oʻchirish mumkin.',
        ],
      },
      {
        h: '7. Qoidalarni qanday qoʻllaymiz',
        p: ['Fikrni rad etishimiz, yashirishimiz yoki kirishni cheklashimiz mumkin. Qaror ustidan sayro.uzb@gmail.com ga yozib norozi boʻlish mumkin.', 'Joy iltimosiga koʻra fikrlarni oʻchirmaymiz va oʻchirishni sotmaymiz.'],
      },
    ],
  },
}

export const LEGAL: Record<LegalLang, Record<LegalKind, LegalDoc>> = { ru, en, uz }
