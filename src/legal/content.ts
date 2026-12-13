import type { LegalLang } from './config'

export type LegalSection = { h: string; p: string[] }
export type LegalDoc = { title: string; lead: string; sections: LegalSection[] }
export type LegalKind = 'privacy' | 'terms' | 'rules'

export const LEGAL_KINDS: LegalKind[] = ['privacy', 'terms', 'rules']

const ru: Record<LegalKind, LegalDoc> = {
  privacy: {
    title: 'Политика конфиденциальности',
    lead: 'Здесь мы объясняем, какие данные собирает Sayro, зачем, как их защищаем и какие права у вас есть. Для отзыва не нужны ваше имя, телефон и местоположение.',
    sections: [
      { h: '1. Кто мы', p: ['Sayro — сервис анонимных отзывов о работе больниц. Сейчас он работает как пилотный проект. Оператором данных является команда Sayro.'] },
      {
        h: '2. Какие данные мы получаем',
        p: [
          'Содержание отзыва: оценка от 1 до 5, ваш текст или голос, ответы в чате с ИИ, выбранное место или врач, язык и время отправки.',
          'Технические данные для защиты от накруток: случайный идентификатор устройства (он хранится в вашем браузере, а на сервере мы оставляем только его необратимый хеш) и хеш IP-адреса. Ключ хеширования IP меняется каждый день, поэтому по хешам нельзя отследить вас от одного дня к другому.',
          'Данные сотрудников больниц: email, роль, больница и связанная запись врача.',
          'Данные заявки больницы: название, имя контактного лица, телефон или email, сообщение.',
        ],
      },
      {
        h: '3. Чего мы не собираем',
        p: [
          'Мы не просим имя, телефон, email, паспорт, адрес или диагноз пациента и не определяем местоположение.',
          'Если вы всё же напишете такие сведения, мы автоматически вырезаем телефоны, email и номера документов, но гарантировать полное удаление не можем. Не пишите чужие персональные и медицинские данные.',
        ],
      },
      {
        h: '4. Зачем мы используем данные',
        p: [
          'Чтобы передать отзыв руководству больницы и показать итоговую статистику. Чтобы защитить сервис от накруток, ботов и спама. Чтобы выполнить требования закона.',
          'Основание: ваше согласие (вы даёте его, отправляя отзыв и ставя отметку), наш законный интерес в защите сервиса, а для сотрудников и больниц — договорённости об использовании сервиса. Мы не продаём данные и не используем их для рекламы.',
        ],
      },
      {
        h: '5. Как работает ИИ',
        p: [
          'Текст отзыва обрабатывают модели ИИ: Anthropic Claude, а запасной вариант — Google Gemini. Они задают уточняющий вопрос, делают короткий нейтральный пересказ и оценивают достоверность. В ИИ не передаются имена врачей и сотрудников, ваши идентификаторы и IP-адрес.',
          'ИИ может ошибаться. Поэтому вы сами подтверждаете пересказ перед отправкой, а оценка достоверности только влияет на то, засчитывается ли отзыв в рейтинг. Никаких решений о конкретных людях ИИ не принимает.',
          'Голос отправляется на распознавание сервису VoiceLab (запасной вариант — Google). Мы не сохраняем аудио, VoiceLab удаляет запись сразу после распознавания, у запасного провайдера действуют его собственные условия.',
        ],
      },
      {
        h: '6. Кто видит ваш отзыв',
        p: [
          'Главврач, директор и модератор больницы видят пересказ, оценку, тему и место сразу. Исходный текст не показывается никому из сотрудников.',
          'Врач видит отзыв о себе не раньше чем через 24 часа, без точного времени и без жалоб о поборах и критичных случаев, которые видит только руководство.',
          'На публичной странице больницы отзыв появляется через 24 часа в виде нейтрального пересказа, без имён и без обвинений в преступлениях.',
          'Администраторы платформы технически имеют доступ к базе данных. К исходному тексту они обращаются только при расследовании злоупотреблений или по законному требованию.',
        ],
      },
      {
        h: '7. Анонимность и её границы',
        p: [
          'Мы не знаем, кто вы. Но абсолютной анонимности нет: по необычным подробностям в тексте человека иногда можно догадаться. Поэтому врач видит отзывы с задержкой, а мы советуем писать о ситуации, а не о людях.',
          'Мы не пытаемся вас вычислить и запрещаем это больницам. По законному запросу мы можем передать только то, что у нас есть, а это технические хеши без имени.',
        ],
      },
      {
        h: '8. Кому мы передаём данные',
        p: [
          'Мы пользуемся такими поставщиками: Supabase (база данных, Франкфурт), Vercel (хостинг, Франкфурт), Anthropic и Google (ИИ), VoiceLab (распознавание голоса), Cloudflare Turnstile (проверка, что вы не робот; он может использовать собственные cookie и сигналы браузера).',
          'Передача происходит только в объёме, нужном для работы сервиса. Других получателей, кроме требований закона, нет.',
        ],
      },
      {
        h: '9. Где хранятся данные',
        p: [
          'Сейчас сервис работает в пилотном режиме на серверах за пределами Узбекистана. Для постоянной работы с больницами персональные данные граждан Узбекистана будут храниться в базах на территории Узбекистана в соответствии с Законом «О персональных данных».',
        ],
      },
      {
        h: '10. Сроки хранения',
        p: [
          'Отзывы хранятся, пока работает сервис и больница им пользуется, чтобы вести статистику.',
          'Отзыв, который вы удалили сами, скрывается сразу и стирается окончательно через 30 дней.',
          'Технические записи для лимитов хранятся 2 суток. Заявки больниц хранятся, пока нужны для связи, и удаляются по запросу. Аккаунты сотрудников — пока у них есть доступ.',
        ],
      },
      {
        h: '11. Ваши права',
        p: [
          'Вы вправе знать, какие данные мы храним, просить исправить или удалить их и отозвать согласие.',
          'Свой отзыв можно изменить или удалить в течение 24 часов с того же устройства: отсканируйте QR-код ещё раз и откройте «Мои отзывы». Позже или с другого устройства напишите нам с описанием отзыва. Мы не знаем автора, поэтому удаляем или обезличиваем отзыв, если он содержит ваши персональные данные или нарушает правила.',
          'Если вы недовольны нашим ответом, вы вправе обратиться в уполномоченный государственный орган по защите персональных данных.',
        ],
      },
      {
        h: '12. Как мы защищаем данные',
        p: [
          'Передача данных идёт по защищённому каналу (HTTPS). Доступ разграничен по ролям и ограничен на уровне базы данных. Идентификаторы хранятся только в виде хешей. Действуют ограничения частоты, защита от ботов и обнаружение подозрительных всплесков.',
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
      { h: '14. Дети', p: ['Если вам нет 18 лет, оставляйте отзыв вместе с родителями или законными представителями. Не пишите данные детей, включая диагнозы.'] },
      { h: '15. Изменения', p: ['Мы можем обновлять эту политику. Дата последнего обновления указана вверху страницы. Существенные изменения мы покажем на сайте.'] },
    ],
  },
  terms: {
    title: 'Условия использования',
    lead: 'Пользуясь Sayro, вы принимаете эти условия. Они касаются пациентов, сотрудников больниц и посетителей сайта.',
    sections: [
      {
        h: '1. О сервисе',
        p: [
          'Sayro собирает отзывы пациентов, помогает обработать их с помощью ИИ и передаёт руководству больницы. Сервис пилотный и предоставляется «как есть».',
          'Sayro — не скорая помощь, не медицинская консультация и не государственный орган. В экстренном случае звоните 103.',
        ],
      },
      {
        h: '2. Кто может пользоваться',
        p: [
          'Отзыв может оставить человек, который лично пользовался услугами больницы, либо его родственник или законный представитель. Если вам нет 18 лет, делайте это вместе с родителями.',
          'Сотрудники больниц пользуются кабинетом только по выданному им доступу.',
        ],
      },
      {
        h: '3. Что вы подтверждаете, отправляя отзыв',
        p: [
          'Отметкой «Подтверждаю, что написанное — правда» вы заявляете, что описываете реальный личный опыт, не выдумали и не исказили факты и пишете от своего имени, а не от чужого.',
          'Вы также заявляете, что не получали и не обещали награду за отзыв и не были попрошены написать его врачом, больницей или конкурентом. Если вы связаны с больницей или врачом, обязательно скажите об этом в тексте.',
          'Вы отвечаете за содержание своего отзыва.',
        ],
      },
      {
        h: '4. Права на отзыв',
        p: [
          'Авторство остаётся за вами. Вы даёте Sayro неисключительное безвозмездное право обрабатывать, переводить, кратко пересказывать и показывать ваш отзыв руководству больницы, врачу и на публичных страницах. Право действует, пока отзыв не удалён.',
        ],
      },
      {
        h: '5. Как мы показываем отзывы',
        p: [
          'Руководство и публичные страницы видят нейтральный пересказ, подготовленный ИИ. Пересказ не является точной цитатой и не оценивает врача как специалиста.',
          'Мы не проверяем факты, описанные в отзывах, и не выступаем судьёй между пациентом и больницей.',
          'Публичный рейтинг считается одинаково для всех больниц по засчитанным отзывам. Платная подписка не влияет на рейтинг, отзывы и сводку. Партнёры отмечены значком «Партнёр», мы не продаём удаление отзывов и скрытие жалоб.',
        ],
      },
      {
        h: '6. Рейтинг врача и решения больницы',
        p: [
          'Рейтинг врача и сигналы о жалобах видны только внутри больницы. Один отзыв никогда не запускает эскалацию. Решения о враче принимает больница, а не Sayro. Мы не даём заключений о квалификации врачей и качестве лечения.',
        ],
      },
      {
        h: '7. Обязанности больниц и их сотрудников',
        p: [
          'Не пытаться установить личность автора, в том числе по времени визита. Не давить на пациента и не мстить ему. Не заказывать, не покупать и не писать отзывы о себе или конкурентах и не просить об этом коллег, родных или друзей. Не предлагать вознаграждение за удаление или изменение отзыва.',
          'Хранить доступ в тайне, использовать данные только для улучшения работы больницы и соблюдать врачебную тайну.',
          'За нарушение мы можем заблокировать доступ и при необходимости сообщить уполномоченным органам.',
        ],
      },
      {
        h: '8. Что запрещено всем',
        p: ['Взламывать сервис, обходить лимиты, отправлять отзывы автоматически или массово, использовать чужие аккаунты, собирать данные сайта программами, использовать данные для рекламы, загружать вредоносный код.'],
      },
      {
        h: '9. Ограничение ответственности',
        p: [
          'В пределах, допускаемых законом, мы не отвечаем за содержание отзывов пользователей, но удаляем нарушающие правила после уведомления. Мы не отвечаем за косвенные убытки и перебои, вызванные внешними поставщиками.',
          'Мы не ограничиваем ответственность, которую по закону ограничить нельзя.',
        ],
      },
      { h: '10. Блокировка', p: ['Мы можем ограничить или прекратить доступ тому, кто нарушает эти условия и Правила отзывов.'] },
      {
        h: '11. Право и споры',
        p: ['К отношениям применяется законодательство Республики Узбекистан. Мы стараемся решать споры переговорами, а если не удалось, споры рассматривает суд Республики Узбекистан.'],
      },
      { h: '12. Изменения', p: ['Мы можем менять условия. Дата последнего обновления указана вверху страницы.'] },
    ],
  },
  rules: {
    title: 'Правила отзывов',
    lead: 'Отзыв должен помогать больнице становиться лучше. Эти правила защищают и пациентов, и сотрудников: от клеветы, фейков и накруток.',
    sections: [
      {
        h: '1. Как написать честный отзыв',
        p: [
          'Расскажите о фактах: что произошло, где, когда и кто по должности. Описывайте ситуацию и свои чувства, а не оценивайте человека.',
          'Не называйте имён и фамилий. Не приписывайте людям преступлений, если не уверены. О вымогательстве и насилии есть правоохранительные органы.',
          'Пишите только о том, что видели или пережили сами.',
        ],
      },
      {
        h: '2. Что запрещено в отзыве',
        p: [
          'Заведомо ложные сведения. Оскорбления, угрозы, мат. Обвинения в преступлениях без фактов. Персональные данные других людей. Диагнозы и медицинские сведения о третьих лицах. Реклама и ссылки. Призывы к травле.',
          'Отзыв от чужого имени, отзыв о месте, где вы не были, отзыв за вознаграждение или по просьбе врача, больницы или конкурента. Повторные отзывы об одном случае.',
        ],
      },
      {
        h: '3. Ответственность автора',
        p: [
          'За заведомо ложные сведения, которые порочат честь, достоинство или деловую репутацию, законодательство Узбекистана предусматривает гражданскую и уголовную ответственность, в том числе за клевету и оскорбление.',
          'По законному запросу суда или следствия мы передадим то, что у нас есть. Это технические хеши, а имени автора у нас нет.',
        ],
      },
      {
        h: '4. Как мы боремся с фейками',
        p: [
          'Перед отправкой автор подтверждает, что написанное правда. ИИ оценивает достоверность: есть ли время, место, детали. Действуют лимиты (не больше 2 отзывов в сутки об одном месте с одного устройства, ограничения по сети) и защита от ботов.',
          'Детектор всплесков отправляет подозрительные серии отзывов в карантин: они не влияют на рейтинг, пока человек не решит. Отзывы без QR-кода не идут в рейтинг врача. Проверка визита через государственные сервисы по желанию планируется.',
          'Решения по карантину принимает человек: главврач, директор или модератор. ИИ только предлагает оценку. Решения фиксируются.',
        ],
      },
      {
        h: '5. Что значит «не засчитан»',
        p: ['Отзыв не удаляется. Руководство видит его с пометкой, но он не влияет на рейтинг и сигналы о жалобах.'],
      },
      {
        h: '6. Право врача и больницы на ответ и спор',
        p: [
          'Врач и больница могут ответить на отзыв: пациент увидит ответ в разделе «Мои отзывы».',
          'Если вы считаете, что отзыв нарушает правила, направьте нам запрос: укажите дату, место и тему отзыва и объясните, почему он нарушает правила. Приложите подтверждения (например, график смен). Мы подтвердим получение и, как правило, ответим в течение 10 рабочих дней.',
          'Мы можем оставить отзыв, не засчитывать его, скрыть, обезличить или удалить, и сообщим вам решение с причиной. Мы не удаляем отзыв только за то, что он негативный, и не продаём удаление.',
        ],
      },
      {
        h: '7. Жалоба на нарушение прав',
        p: [
          'Любой человек может сообщить, что отзыв нарушает его права: содержит его персональные данные, клевету или угрозы. Укажите, о каком отзыве речь, и что именно нарушено.',
          'Угрозы и персональные данные мы убираем в первую очередь.',
        ],
      },
      {
        h: '8. Что мы делаем при нарушениях',
        p: ['Отзыв не засчитывается, скрывается или удаляется. Отправка с устройства ограничивается. При угрозе жизни или здоровью и по законному требованию мы можем сообщить уполномоченным органам.'],
      },
    ],
  },
}

const en: Record<LegalKind, LegalDoc> = {
  privacy: {
    title: 'Privacy Policy',
    lead: 'This page explains what data Sayro collects, why, how we protect it and what rights you have. A review does not need your name, phone number or location.',
    sections: [
      { h: '1. Who we are', p: ['Sayro is a service for anonymous reviews of hospital care. It currently runs as a pilot project. The data operator is the Sayro team.'] },
      {
        h: '2. What data we receive',
        p: [
          'Review content: a rating from 1 to 5, your text or voice, your answers in the AI chat, the chosen place or doctor, the language and the time of sending.',
          'Technical data to prevent manipulation: a random device identifier (stored in your browser; on the server we keep only its irreversible hash) and a hash of your IP address. The IP hashing key changes every day, so the hashes cannot be used to follow you from one day to the next.',
          'Hospital staff data: email, role, hospital and the linked doctor record.',
          'Hospital request data: the hospital name, contact person, phone or email and a message.',
        ],
      },
      {
        h: '3. What we do not collect',
        p: [
          'We do not ask for a patient’s name, phone, email, passport, address or diagnosis, and we do not detect location.',
          'If you write such details anyway, we automatically remove phone numbers, emails and document numbers, but we cannot guarantee complete removal. Do not write other people’s personal or medical data.',
        ],
      },
      {
        h: '4. Why we use data',
        p: [
          'To pass your review to hospital management and to show aggregate statistics. To protect the service from manipulation, bots and spam. To meet legal requirements.',
          'Basis: your consent (given by sending a review and ticking the box), our legitimate interest in protecting the service, and, for staff and hospitals, the agreement to use the service. We do not sell data and do not use it for advertising.',
        ],
      },
      {
        h: '5. How AI is used',
        p: [
          'AI models process the review text: Anthropic Claude, with Google Gemini as a fallback. They ask a clarifying question, write a short neutral summary and assess credibility. Names of doctors and staff, your identifiers and your IP address are not sent to AI.',
          'AI can make mistakes. That is why you confirm the summary yourself before sending, and the credibility score only affects whether a review counts towards the rating. AI makes no decisions about specific people.',
          'Voice is sent for recognition to VoiceLab (Google is the fallback). We do not store audio; VoiceLab deletes the recording right after recognition, and the fallback provider applies its own terms.',
        ],
      },
      {
        h: '6. Who sees your review',
        p: [
          'The head doctor, the director and the hospital moderator see the summary, rating, topic and place immediately. The original text is not shown to any staff member.',
          'The doctor sees a review about them no earlier than 24 hours later, without the exact time and without complaints about bribes and critical cases, which only management sees.',
          'On the public hospital page a review appears after 24 hours as a neutral summary, without names and without accusations of crimes.',
          'Platform administrators technically have access to the database. They open the original text only to investigate abuse or on a lawful demand.',
        ],
      },
      {
        h: '7. Anonymity and its limits',
        p: [
          'We do not know who you are. But anonymity is not absolute: unusual details in a text can sometimes give a person away. That is why doctors see reviews with a delay, and we advise writing about the situation, not about people.',
          'We do not try to identify you and we forbid hospitals from doing so. On a lawful request we can only hand over what we have, which is technical hashes without a name.',
        ],
      },
      {
        h: '8. Who we share data with',
        p: [
          'We use these providers: Supabase (database, Frankfurt), Vercel (hosting, Frankfurt), Anthropic and Google (AI), VoiceLab (voice recognition), Cloudflare Turnstile (a check that you are not a robot; it may use its own cookies and browser signals).',
          'Data is shared only as far as the service needs. There are no other recipients except where the law requires.',
        ],
      },
      {
        h: '9. Where data is stored',
        p: [
          'The service currently runs as a pilot on servers outside Uzbekistan. For permanent work with hospitals, personal data of Uzbekistan citizens will be stored in databases located in Uzbekistan, in line with the Law “On Personal Data”.',
        ],
      },
      {
        h: '10. How long we keep data',
        p: [
          'Reviews are kept while the service operates and the hospital uses it, so that statistics can be maintained.',
          'A review you delete yourself is hidden immediately and erased for good after 30 days.',
          'Technical records for rate limits are kept for 2 days. Hospital requests are kept while needed for contact and deleted on request. Staff accounts are kept while they have access.',
        ],
      },
      {
        h: '11. Your rights',
        p: [
          'You may know what data we hold, ask us to correct or delete it, and withdraw consent.',
          'You can edit or delete your review within 24 hours from the same device: scan the QR code again and open “My reviews”. Later, or from another device, write to us describing the review. We do not know the author, so we delete or anonymise a review if it contains your personal data or breaks the rules.',
          'If you are unhappy with our reply, you may contact the competent state authority for personal data protection.',
        ],
      },
      {
        h: '12. How we protect data',
        p: [
          'Data travels over a secure channel (HTTPS). Access is split by role and enforced at the database level. Identifiers are kept only as hashes. We apply rate limits, bot protection and detection of suspicious bursts.',
          'If a leak happens, we will notify those we can reach and the competent authority within the time set by law.',
        ],
      },
      {
        h: '13. Cookies and browser storage',
        p: [
          'We do not use advertising or tracking cookies. Your browser stores a random device identifier (so you can edit or delete a review and so rate limits work), your language, the colour theme and the places where you recently scanned a QR code (7 days).',
          'If you clear your browser data, you lose access to your reviews. That is the price of anonymity.',
        ],
      },
      { h: '14. Children', p: ['If you are under 18, leave a review together with a parent or legal guardian. Do not write children’s data, including diagnoses.'] },
      { h: '15. Changes', p: ['We may update this policy. The date of the last update is shown at the top of the page. We will show significant changes on the site.'] },
    ],
  },
  terms: {
    title: 'Terms of Use',
    lead: 'By using Sayro you accept these terms. They apply to patients, hospital staff and site visitors.',
    sections: [
      {
        h: '1. About the service',
        p: [
          'Sayro collects patient reviews, helps process them with AI and passes them to hospital management. The service is a pilot and is provided “as is”.',
          'Sayro is not an ambulance, not medical advice and not a state authority. In an emergency call 103.',
        ],
      },
      {
        h: '2. Who may use it',
        p: [
          'A review may be left by a person who personally used the hospital’s services, or by their relative or legal representative. If you are under 18, do it together with a parent.',
          'Hospital staff use the dashboard only with the access they were given.',
        ],
      },
      {
        h: '3. What you confirm when you send a review',
        p: [
          'By ticking “I confirm that what I wrote is true” you state that you describe a real personal experience, did not invent or distort facts, and write in your own name, not someone else’s.',
          'You also state that you did not receive or promise a reward for the review and were not asked to write it by a doctor, a hospital or a competitor. If you are connected to a hospital or a doctor, say so in the text.',
          'You are responsible for the content of your review.',
        ],
      },
      {
        h: '4. Rights in your review',
        p: [
          'You remain the author. You grant Sayro a non-exclusive, royalty-free right to process, translate, summarise and show your review to hospital management, the doctor and on public pages. The right lasts until the review is deleted.',
        ],
      },
      {
        h: '5. How we show reviews',
        p: [
          'Management and public pages see a neutral summary prepared by AI. The summary is not an exact quote and does not assess a doctor as a professional.',
          'We do not verify the facts described in reviews and we are not a judge between a patient and a hospital.',
          'The public rating is calculated the same way for every hospital from counted reviews. A paid subscription does not affect the rating, the reviews or the summary. Partners are marked with a “Partner” badge, and we do not sell the removal of reviews or the hiding of complaints.',
        ],
      },
      {
        h: '6. Doctor rating and hospital decisions',
        p: [
          'A doctor’s rating and complaint signals are visible only inside the hospital. A single review never triggers an escalation. Decisions about a doctor are made by the hospital, not by Sayro. We give no opinion on doctors’ qualifications or quality of treatment.',
        ],
      },
      {
        h: '7. Duties of hospitals and their staff',
        p: [
          'Do not try to identify the author, including by visit time. Do not pressure or retaliate against a patient. Do not order, buy or write reviews about yourself or competitors, and do not ask colleagues, relatives or friends to. Do not offer a reward for deleting or changing a review.',
          'Keep your access confidential, use the data only to improve the hospital’s work and respect medical confidentiality.',
          'For a breach we may block access and, if needed, inform the competent authorities.',
        ],
      },
      {
        h: '8. What is forbidden for everyone',
        p: ['Hacking the service, bypassing limits, sending reviews automatically or in bulk, using other people’s accounts, scraping the site with programs, using data for advertising, uploading malicious code.'],
      },
      {
        h: '9. Limitation of liability',
        p: [
          'To the extent the law allows, we are not responsible for the content of user reviews, but we remove those that break the rules once notified. We are not responsible for indirect losses and outages caused by external providers.',
          'We do not limit liability that cannot be limited by law.',
        ],
      },
      { h: '10. Blocking', p: ['We may restrict or end access for anyone who breaks these terms and the Review Rules.'] },
      {
        h: '11. Law and disputes',
        p: ['The law of the Republic of Uzbekistan applies. We try to settle disputes by talking, and if that fails, disputes are heard by a court of the Republic of Uzbekistan.'],
      },
      { h: '12. Changes', p: ['We may change these terms. The date of the last update is shown at the top of the page.'] },
    ],
  },
  rules: {
    title: 'Review Rules',
    lead: 'A review should help a hospital get better. These rules protect both patients and staff from defamation, fakes and manipulation.',
    sections: [
      {
        h: '1. How to write an honest review',
        p: [
          'Describe facts: what happened, where, when and who by role. Describe the situation and how you felt, and do not judge the person.',
          'Do not name people. Do not accuse anyone of a crime if you are not sure. For extortion and violence there are law enforcement bodies.',
          'Write only about what you saw or experienced yourself.',
        ],
      },
      {
        h: '2. What is forbidden in a review',
        p: [
          'Knowingly false statements. Insults, threats, swearing. Accusations of crimes without facts. Other people’s personal data. Diagnoses and medical details of third parties. Advertising and links. Calls to harass someone.',
          'A review in someone else’s name, a review of a place you did not visit, a review for a reward or at the request of a doctor, a hospital or a competitor. Repeat reviews of the same case.',
        ],
      },
      {
        h: '3. The author’s responsibility',
        p: [
          'For knowingly false statements that damage honour, dignity or business reputation, the law of Uzbekistan provides civil and criminal liability, including for defamation and insult.',
          'On a lawful request from a court or investigators we will hand over what we have. That is technical hashes; we do not have the author’s name.',
        ],
      },
      {
        h: '4. How we fight fakes',
        p: [
          'Before sending, the author confirms that what they wrote is true. AI assesses credibility: whether there is a time, a place and details. Limits apply (at most 2 reviews a day about one place from one device, and network limits) along with bot protection.',
          'A burst detector sends suspicious series of reviews to quarantine: they do not affect the rating until a person decides. Reviews without a QR code do not count towards a doctor’s rating. Visit verification through state services is planned as an option.',
          'Quarantine decisions are made by a person: the head doctor, the director or a moderator. AI only suggests an assessment. Decisions are logged.',
        ],
      },
      {
        h: '5. What “not counted” means',
        p: ['The review is not deleted. Management sees it with a mark, but it does not affect the rating or complaint signals.'],
      },
      {
        h: '6. A doctor’s and hospital’s right to reply and to dispute',
        p: [
          'A doctor and a hospital can reply to a review: the patient sees the reply in “My reviews”.',
          'If you think a review breaks the rules, send us a request: give the date, place and topic of the review and explain why it breaks the rules. Attach evidence (for example, a shift schedule). We will confirm receipt and, as a rule, reply within 10 working days.',
          'We may keep the review, not count it, hide it, anonymise it or delete it, and we will tell you the decision with the reason. We do not delete a review just because it is negative, and we do not sell deletion.',
        ],
      },
      {
        h: '7. A complaint about a rights violation',
        p: [
          'Anyone can report that a review violates their rights: contains their personal data, defamation or threats. Say which review it is and what exactly is violated.',
          'We remove threats and personal data first.',
        ],
      },
      {
        h: '8. What we do about violations',
        p: ['The review is not counted, hidden or deleted. Sending from the device is restricted. For a threat to life or health, or on a lawful demand, we may inform the competent authorities.'],
      },
    ],
  },
}

const uz: Record<LegalKind, LegalDoc> = {
  privacy: {
    title: 'Maxfiylik siyosati',
    lead: 'Bu yerda Sayro qanday maʼlumotlarni yigʻishi, nima uchun, ularni qanday himoya qilishi va sizning qanday huquqlaringiz borligi tushuntiriladi. Fikr qoldirish uchun ismingiz, telefon raqamingiz va joylashuvingiz kerak emas.',
    sections: [
      { h: '1. Biz kimmiz', p: ['Sayro — shifoxonalar ishi haqida anonim fikrlar xizmati. Hozir u pilot loyiha sifatida ishlaydi. Maʼlumotlar operatori — Sayro jamoasi.'] },
      {
        h: '2. Qanday maʼlumotlarni olamiz',
        p: [
          'Fikr mazmuni: 1 dan 5 gacha baho, matn yoki ovozingiz, AI bilan chatdagi javoblaringiz, tanlangan joy yoki shifokor, til va yuborilgan vaqt.',
          'Soxta fikrlardan himoya uchun texnik maʼlumotlar: qurilmaning tasodifiy identifikatori (u brauzeringizda saqlanadi, serverda esa faqat uning qaytarib boʻlmaydigan xeshi qoladi) va IP-manzil xeshi. IP xeshlash kaliti har kuni oʻzgaradi, shuning uchun xeshlar orqali sizni bir kundan ikkinchi kunga kuzatib boʻlmaydi.',
          'Shifoxona xodimlari maʼlumotlari: email, rol, shifoxona va bogʻlangan shifokor yozuvi.',
          'Shifoxona arizasi maʼlumotlari: nomi, aloqa shaxsi, telefon yoki email, xabar.',
        ],
      },
      {
        h: '3. Nimalarni yigʻmaymiz',
        p: [
          'Biz bemorning ismi, telefoni, emaili, pasporti, manzili yoki tashxisini soʻramaymiz va joylashuvni aniqlamaymiz.',
          'Agar shunday maʼlumotlarni yozsangiz, telefon, email va hujjat raqamlarini avtomatik oʻchiramiz, lekin toʻliq oʻchirilishiga kafolat bera olmaymiz. Boshqa odamlarning shaxsiy va tibbiy maʼlumotlarini yozmang.',
        ],
      },
      {
        h: '4. Maʼlumotlardan nima uchun foydalanamiz',
        p: [
          'Fikrni shifoxona rahbariyatiga yetkazish va umumiy statistikani koʻrsatish uchun. Xizmatni soxtalashtirish, botlar va spamdan himoya qilish uchun. Qonun talablarini bajarish uchun.',
          'Asos: sizning rozilingiz (fikr yuborib, belgi qoʻyganingizda berasiz), xizmatni himoya qilishdagi qonuniy manfaatimiz, xodimlar va shifoxonalar uchun esa xizmatdan foydalanish kelishuvi. Maʼlumotlarni sotmaymiz va reklama uchun ishlatmaymiz.',
        ],
      },
      {
        h: '5. AI qanday ishlaydi',
        p: [
          'Fikr matnini AI modellari qayta ishlaydi: Anthropic Claude, zaxira variant — Google Gemini. Ular aniqlashtiruvchi savol beradi, qisqa neytral bayon tayyorlaydi va ishonchlilikni baholaydi. AIga shifokorlar va xodimlar ismlari, sizning identifikatorlaringiz va IP-manzilingiz yuborilmaydi.',
          'AI xato qilishi mumkin. Shuning uchun yuborishdan oldin bayonni oʻzingiz tasdiqlaysiz, ishonchlilik bahosi esa faqat fikr reytingga hisoblanishiga taʼsir qiladi. AI aniq insonlar haqida qaror qabul qilmaydi.',
          'Ovoz aniqlash uchun VoiceLab xizmatiga yuboriladi (zaxira — Google). Biz audioni saqlamaymiz, VoiceLab yozuvni aniqlashdan keyin darhol oʻchiradi, zaxira provayderda oʻzining shartlari amal qiladi.',
        ],
      },
      {
        h: '6. Fikringizni kim koʻradi',
        p: [
          'Bosh shifokor, direktor va shifoxona moderatori bayon, baho, mavzu va joyni darhol koʻradi. Asl matn hech bir xodimga koʻrsatilmaydi.',
          'Shifokor u haqidagi fikrni 24 soatdan keyin, aniq vaqtsiz va faqat rahbariyat koʻradigan pora va jiddiy holatlar haqidagi shikoyatlarsiz koʻradi.',
          'Shifoxonaning ochiq sahifasida fikr 24 soatdan keyin neytral bayon shaklida, ismlarsiz va jinoyatda ayblovlarsiz paydo boʻladi.',
          'Platforma administratorlari texnik jihatdan bazaga kirish huquqiga ega. Asl matnga faqat suiisteʼmolni tekshirish uchun yoki qonuniy talab boʻyicha murojaat qilishadi.',
        ],
      },
      {
        h: '7. Anonimlik va uning chegaralari',
        p: [
          'Biz sizning kimligingizni bilmaymiz. Lekin mutlaq anonimlik yoʻq: matndagi nodir tafsilotlar orqali baʼzan odamni taxmin qilish mumkin. Shuning uchun shifokor fikrlarni kechikish bilan koʻradi, biz esa odamlar haqida emas, vaziyat haqida yozishni maslahat beramiz.',
          'Biz sizni aniqlashga urinmaymiz va shifoxonalarga buni taqiqlaymiz. Qonuniy soʻrov boʻyicha faqat bizda borini beramiz, bu ismsiz texnik xeshlar.',
        ],
      },
      {
        h: '8. Maʼlumotlarni kimlarga uzatamiz',
        p: [
          'Quyidagi taʼminotchilardan foydalanamiz: Supabase (maʼlumotlar bazasi, Frankfurt), Vercel (hosting, Frankfurt), Anthropic va Google (AI), VoiceLab (ovozni aniqlash), Cloudflare Turnstile (siz robot emasligingizni tekshirish; u oʻzining cookie fayllari va brauzer signallaridan foydalanishi mumkin).',
          'Uzatish faqat xizmat ishlashi uchun zarur hajmda amalga oshadi. Qonun talablaridan tashqari boshqa qabul qiluvchilar yoʻq.',
        ],
      },
      {
        h: '9. Maʼlumotlar qayerda saqlanadi',
        p: [
          'Hozir xizmat pilot rejimida Oʻzbekiston tashqarisidagi serverlarda ishlaydi. Shifoxonalar bilan doimiy ishlash uchun Oʻzbekiston fuqarolarining shaxsiy maʼlumotlari «Shaxsga doir maʼlumotlar toʻgʻrisida»gi Qonunga muvofiq Oʻzbekiston hududidagi bazalarda saqlanadi.',
        ],
      },
      {
        h: '10. Saqlash muddatlari',
        p: [
          'Fikrlar xizmat ishlayotgan va shifoxona undan foydalanayotgan vaqtda statistika yuritish uchun saqlanadi.',
          'Oʻzingiz oʻchirgan fikr darhol yashiriladi va 30 kundan keyin butunlay oʻchiriladi.',
          'Cheklovlar uchun texnik yozuvlar 2 sutka saqlanadi. Shifoxona arizalari aloqa uchun kerak boʻlguncha saqlanadi va soʻrov boʻyicha oʻchiriladi. Xodimlar akkauntlari ularda kirish huquqi borida saqlanadi.',
        ],
      },
      {
        h: '11. Sizning huquqlaringiz',
        p: [
          'Biz qanday maʼlumotlarni saqlayotganimizni bilish, ularni tuzatish yoki oʻchirishni soʻrash va rozilikni qaytarib olish huquqingiz bor.',
          'Fikringizni 24 soat ichida xuddi shu qurilmadan oʻzgartirish yoki oʻchirish mumkin: QR-kodni yana skanerlang va «Mening fikrlarim» boʻlimini oching. Keyinroq yoki boshqa qurilmadan fikr tavsifi bilan bizga yozing. Biz muallifni bilmaymiz, shuning uchun fikr sizning shaxsiy maʼlumotlaringizni oʻz ichiga olsa yoki qoidalarni buzsa, uni oʻchiramiz yoki shaxssizlantiramiz.',
          'Javobimizdan norozi boʻlsangiz, shaxsiy maʼlumotlarni himoya qilish boʻyicha vakolatli davlat organiga murojaat qilishingiz mumkin.',
        ],
      },
      {
        h: '12. Maʼlumotlarni qanday himoya qilamiz',
        p: [
          'Maʼlumotlar himoyalangan kanal (HTTPS) orqali uzatiladi. Kirish rollarga qarab ajratilgan va maʼlumotlar bazasi darajasida cheklangan. Identifikatorlar faqat xesh koʻrinishida saqlanadi. Chastota cheklovlari, botlardan himoya va shubhali toʻlqinlarni aniqlash ishlaydi.',
          'Sizib chiqish yuz bersa, xabar berish mumkin boʻlganlarga va vakolatli organga qonunda belgilangan muddatlarda xabar beramiz.',
        ],
      },
      {
        h: '13. Cookie va brauzer xotirasi',
        p: [
          'Biz reklama va kuzatuv cookie fayllaridan foydalanmaymiz. Brauzeringizda quyidagilar saqlanadi: qurilmaning tasodifiy identifikatori (fikrni oʻzgartirish yoki oʻchirish va cheklovlar ishlashi uchun), til, mavzu va yaqinda QR-kod skanerlagan joylaringiz (7 kun).',
          'Brauzer maʼlumotlarini tozalasangiz, fikrlaringizga kirish huquqini yoʻqotasiz. Bu anonimlik narxi.',
        ],
      },
      { h: '14. Bolalar', p: ['18 yoshga toʻlmagan boʻlsangiz, fikrni ota-onangiz yoki qonuniy vakilingiz bilan birga qoldiring. Bolalar maʼlumotlarini, shu jumladan tashxislarini yozmang.'] },
      { h: '15. Oʻzgarishlar', p: ['Biz bu siyosatni yangilashimiz mumkin. Oxirgi yangilanish sanasi sahifa tepasida koʻrsatilgan. Muhim oʻzgarishlarni saytda koʻrsatamiz.'] },
    ],
  },
  terms: {
    title: 'Foydalanish shartlari',
    lead: 'Sayrodan foydalanib, siz ushbu shartlarni qabul qilasiz. Ular bemorlar, shifoxona xodimlari va sayt mehmonlariga tegishli.',
    sections: [
      {
        h: '1. Xizmat haqida',
        p: [
          'Sayro bemor fikrlarini yigʻadi, ularni AI yordamida qayta ishlashga yordam beradi va shifoxona rahbariyatiga yetkazadi. Xizmat pilot va «borligicha» taqdim etiladi.',
          'Sayro — tez yordam emas, tibbiy maslahat emas va davlat organi emas. Shoshilinch holatda 103 ga qoʻngʻiroq qiling.',
        ],
      },
      {
        h: '2. Kim foydalanishi mumkin',
        p: [
          'Fikrni shifoxona xizmatlaridan shaxsan foydalangan odam yoki uning qarindoshi yoki qonuniy vakili qoldirishi mumkin. 18 yoshga toʻlmagan boʻlsangiz, buni ota-onangiz bilan birga qiling.',
          'Shifoxona xodimlari kabinetdan faqat berilgan kirish huquqi bilan foydalanadi.',
        ],
      },
      {
        h: '3. Fikr yuborishda nimani tasdiqlaysiz',
        p: [
          '«Yozganlarim haqiqat ekanini tasdiqlayman» belgisi bilan siz haqiqiy shaxsiy tajribani bayon qilayotganingizni, faktlarni oʻylab topmaganingiz va buzmaganingizni, oʻz nomingizdan yozayotganingizni bildirasiz.',
          'Shuningdek, fikr uchun mukofot olmaganingiz yoki va’da qilmaganingizni, shifokor, shifoxona yoki raqobatchi sizdan yozishni soʻramaganini bildirasiz. Agar shifoxona yoki shifokor bilan bogʻliq boʻlsangiz, buni matnda albatta aytib oʻting.',
          'Fikringiz mazmuni uchun oʻzingiz javobgarsiz.',
        ],
      },
      {
        h: '4. Fikrga boʻlgan huquqlar',
        p: [
          'Mualliflik sizda qoladi. Siz Sayroga fikringizni qayta ishlash, tarjima qilish, qisqacha bayon qilish va shifoxona rahbariyatiga, shifokorga hamda ochiq sahifalarda koʻrsatish uchun ekskluziv boʻlmagan, bepul huquq berasiz. Huquq fikr oʻchirilgunicha amal qiladi.',
        ],
      },
      {
        h: '5. Fikrlarni qanday koʻrsatamiz',
        p: [
          'Rahbariyat va ochiq sahifalar AI tayyorlagan neytral bayonni koʻradi. Bayon aniq iqtibos emas va shifokorni mutaxassis sifatida baholamaydi.',
          'Biz fikrlarda bayon qilingan faktlarni tekshirmaymiz va bemor bilan shifoxona oʻrtasida hakam emasmiz.',
          'Ochiq reyting barcha shifoxonalar uchun bir xil, hisoblangan fikrlar boʻyicha hisoblanadi. Pullik obuna reytingga, fikrlarga va xulosaga taʼsir qilmaydi. Hamkorlar «Hamkor» belgisi bilan belgilangan, fikrlarni oʻchirish va shikoyatlarni yashirishni sotmaymiz.',
        ],
      },
      {
        h: '6. Shifokor reytingi va shifoxona qarorlari',
        p: [
          'Shifokor reytingi va shikoyat signallari faqat shifoxona ichida koʻrinadi. Bitta fikr hech qachon eskalatsiyani ishga tushirmaydi. Shifokor haqidagi qarorlarni shifoxona qabul qiladi, Sayro emas. Biz shifokorlar malakasi va davolash sifati haqida xulosa bermaymiz.',
        ],
      },
      {
        h: '7. Shifoxonalar va ularning xodimlari majburiyatlari',
        p: [
          'Muallif shaxsini, shu jumladan tashrif vaqti boʻyicha, aniqlashga urinmaslik. Bemorga bosim oʻtkazmaslik va undan oʻch olmaslik. Oʻzi yoki raqobatchilar haqida fikrlarni buyurtma qilmaslik, sotib olmaslik va yozmaslik, hamkasblar, qarindoshlar yoki doʻstlardan buni soʻramaslik. Fikrni oʻchirish yoki oʻzgartirish uchun mukofot taklif qilmaslik.',
          'Kirish huquqini sir saqlash, maʼlumotlardan faqat shifoxona ishini yaxshilash uchun foydalanish va shifokorlik sirini saqlash.',
          'Buzilish uchun kirishni bloklashimiz va zarur boʻlsa vakolatli organlarga xabar berishimiz mumkin.',
        ],
      },
      {
        h: '8. Hamma uchun nima taqiqlangan',
        p: ['Xizmatni buzish, cheklovlarni chetlab oʻtish, fikrlarni avtomatik yoki ommaviy yuborish, boshqalarning akkauntlaridan foydalanish, saytdan dasturlar bilan maʼlumot yigʻish, maʼlumotlarni reklama uchun ishlatish, zararli kod yuklash.'],
      },
      {
        h: '9. Javobgarlikni cheklash',
        p: [
          'Qonun ruxsat bergan doirada biz foydalanuvchilar fikrlari mazmuni uchun javobgar emasmiz, lekin qoidalarni buzganlarini xabar berilgandan keyin oʻchiramiz. Bilvosita zararlar va tashqi taʼminotchilar sabab boʻlgan uzilishlar uchun javobgar emasmiz.',
          'Qonunga koʻra cheklab boʻlmaydigan javobgarlikni cheklamaymiz.',
        ],
      },
      { h: '10. Bloklash', p: ['Biz ushbu shartlar va Fikr qoidalarini buzgan kishining kirishini cheklashimiz yoki toʻxtatishimiz mumkin.'] },
      {
        h: '11. Huquq va nizolar',
        p: ['Munosabatlarga Oʻzbekiston Respublikasi qonunchiligi qoʻllaniladi. Nizolarni muzokaralar bilan hal qilishga harakat qilamiz, agar bu bajarilmasa, nizolarni Oʻzbekiston Respublikasi sudi koʻradi.'],
      },
      { h: '12. Oʻzgarishlar', p: ['Biz shartlarni oʻzgartirishimiz mumkin. Oxirgi yangilanish sanasi sahifa tepasida koʻrsatilgan.'] },
    ],
  },
  rules: {
    title: 'Fikr qoidalari',
    lead: 'Fikr shifoxonaning yaxshilanishiga yordam berishi kerak. Bu qoidalar bemorlarni ham, xodimlarni ham tuhmat, soxta fikrlar va sun’iy oshirishdan himoya qiladi.',
    sections: [
      {
        h: '1. Halol fikrni qanday yozish kerak',
        p: [
          'Faktlar haqida yozing: nima boʻldi, qayerda, qachon va lavozimi boʻyicha kim. Vaziyatni va oʻz his-tuygʻularingizni bayon qiling, insonni baholamang.',
          'Ism va familiyalarni aytmang. Ishonchingiz komil boʻlmasa, hech kimga jinoyat nisbat bermang. Tovlamachilik va zoʻravonlik boʻyicha huquqni muhofaza qilish organlari bor.',
          'Faqat oʻzingiz koʻrgan yoki boshdan kechirgan narsa haqida yozing.',
        ],
      },
      {
        h: '2. Fikrda nima taqiqlangan',
        p: [
          'Bila turib yolgʻon maʼlumotlar. Haqorat, tahdid, soʻkinish. Faktsiz jinoyatda ayblovlar. Boshqa odamlarning shaxsiy maʼlumotlari. Uchinchi shaxslarning tashxislari va tibbiy maʼlumotlari. Reklama va havolalar. Ta’qibga chaqiriqlar.',
          'Boshqa odam nomidan fikr, siz boʻlmagan joy haqida fikr, mukofot uchun yoki shifokor, shifoxona yoki raqobatchi soʻroviga koʻra yozilgan fikr. Bir hodisa haqida takroriy fikrlar.',
        ],
      },
      {
        h: '3. Muallifning javobgarligi',
        p: [
          'Sha’n, qadr-qimmat yoki ishchanlik obroʻsiga putur yetkazuvchi bila turib yolgʻon maʼlumotlar uchun Oʻzbekiston qonunchiligi fuqarolik va jinoiy javobgarlikni, shu jumladan tuhmat va haqorat uchun javobgarlikni nazarda tutadi.',
          'Sud yoki tergovning qonuniy soʻrovi boʻyicha bizda borini beramiz. Bu texnik xeshlar, muallifning ismi bizda yoʻq.',
        ],
      },
      {
        h: '4. Soxta fikrlarga qarshi qanday kurashamiz',
        p: [
          'Yuborishdan oldin muallif yozganlari haqiqat ekanini tasdiqlaydi. AI ishonchlilikni baholaydi: vaqt, joy, tafsilotlar bormi. Cheklovlar amal qiladi (bitta qurilmadan bitta joy haqida sutkada 2 tadan koʻp fikr emas, tarmoq cheklovlari) va botlardan himoya ishlaydi.',
          'Toʻlqinlar detektori shubhali fikrlar seriyasini karantinga yuboradi: inson qaror qilmaguncha ular reytingga taʼsir qilmaydi. QR-kodsiz fikrlar shifokor reytingiga kirmaydi. Davlat xizmatlari orqali tashrifni tekshirish ixtiyoriy variant sifatida rejalashtirilgan.',
          'Karantin boʻyicha qarorlarni inson qabul qiladi: bosh shifokor, direktor yoki moderator. AI faqat baho taklif qiladi. Qarorlar qayd etiladi.',
        ],
      },
      {
        h: '5. «Hisoblanmagan» nimani anglatadi',
        p: ['Fikr oʻchirilmaydi. Rahbariyat uni belgi bilan koʻradi, lekin u reytingga va shikoyat signallariga taʼsir qilmaydi.'],
      },
      {
        h: '6. Shifokor va shifoxonaning javob berish va bahslashish huquqi',
        p: [
          'Shifokor va shifoxona fikrga javob berishi mumkin: bemor javobni «Mening fikrlarim» boʻlimida koʻradi.',
          'Fikr qoidalarni buzadi deb hisoblasangiz, bizga soʻrov yuboring: fikr sanasi, joyi va mavzusini koʻrsating va nima uchun qoidalarni buzishini tushuntiring. Tasdiqlovchi hujjatlarni ilova qiling (masalan, smena jadvali). Biz qabul qilinganini tasdiqlaymiz va odatda 10 ish kuni ichida javob beramiz.',
          'Biz fikrni qoldirishimiz, hisoblamasligimiz, yashirishimiz, shaxssizlantirishimiz yoki oʻchirishimiz mumkin va qarorni sababi bilan bildiramiz. Fikr shunchaki salbiy boʻlgani uchun uni oʻchirmaymiz va oʻchirishni sotmaymiz.',
        ],
      },
      {
        h: '7. Huquqlar buzilishi haqida shikoyat',
        p: [
          'Har kim fikr uning huquqlarini buzayotganini xabar qilishi mumkin: uning shaxsiy maʼlumotlarini, tuhmat yoki tahdidlarni oʻz ichiga olgan. Qaysi fikr haqida ekanini va aynan nima buzilganini koʻrsating.',
          'Tahdidlar va shaxsiy maʼlumotlarni birinchi navbatda olib tashlaymiz.',
        ],
      },
      {
        h: '8. Buzilishlarda nima qilamiz',
        p: ['Fikr hisoblanmaydi, yashiriladi yoki oʻchiriladi. Qurilmadan yuborish cheklanadi. Hayot yoki sogʻliqqa tahdid boʻlsa va qonuniy talab boʻyicha vakolatli organlarga xabar berishimiz mumkin.'],
      },
    ],
  },
}

export const LEGAL: Record<LegalLang, Record<LegalKind, LegalDoc>> = { ru, en, uz }
