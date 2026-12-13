# Техника MedOvoz

Главный приоритет — **скорость**: страница пациента открывается мгновенно на слабом телефоне, ответ ИИ начинает печататься меньше чем через секунду.

## Стек
| Слой | Выбор |
|---|---|
| Фронт | Vite + React + TypeScript + Tailwind + shadcn/ui (Radix) + Lucide |
| Роутинг и данные | React Router, TanStack Query |
| Языки | i18next (uz, ru, en), ключи в `src/locales/*.json` |
| Анимации | Motion (лёгкие переходы) |
| Звук | Tone.js, **только в кабинете главврача**, загружается лениво |
| Графики | Recharts, лениво |
| QR-постеры | `qrcode` (грузится лениво, только на странице постеров) и печать браузера: «Сохранить как PDF» через `window.print()`. Отдельной PDF-библиотеки нет |
| БД, realtime, вход | Supabase (Postgres, Realtime, Auth для главврачей), регион Frankfurt |
| Сервер | Vercel Functions (`/api/*`), регион `fra1`, рядом с Supabase |
| ИИ | Gemini Flash, ключ **только на сервере** |
| Голос → текст | Выбираем по тесту Сарвара (VoiceLab, Gemini, Clarion, ElevenLabs). До результатов теста используем Gemini: ключ уже есть |
| Защита от ботов | Cloudflare Turnstile (невидимая капча) |
| Тесты | Vitest |

## Скорость
- Код страницы пациента (`/q/*`) отделён от остального: кабинет, графики, PDF и Tone.js в него не попадают. Цель — меньше 120 КБ gzip.
- Ответы ИИ в чате **стримятся** по токенам. Уточняющие вопросы задаёт лёгкая модель Flash-Lite, финальный разбор делает Flash со структурированным JSON.
- Шрифты подключаются с `display=swap`, только нужные веса и наборы символов (latin, cyrillic).
- Звук на телефоне не нужен: у пациента короткий тактильный или визуальный отклик, без Tone.js.
- Публичные страницы больниц кешируются. ИИ-сводка пересчитывается раз в N новых отзывов, а не при каждом заходе.

## Поток данных
```
QR /q/:token
  → GET /api/qr/:token            → больница, отделение, место
  → POST /api/session             → Turnstile + проверка лимитов (без записи) → подписанный токен сессии на 30 мин
  → POST /api/chat (stream)       → уточняющие вопросы (Flash-Lite)
  → POST /api/feedback/preview    → итог для подтверждения (Flash, JSON) + подпись, чтобы клиент не подделал разбор
  → POST /api/feedback            → проверки: Turnstile, лимиты, клятва, запись, ответ пациенту
        ├─ insert feedback → Supabase Realtime → лента главврача (звук Tone.js)
        ├─ detect_burst() → при всплеске quarantined = true
        └─ recalc_rating(staff_id) → эскалация врач / главврач / директор
```
## Голос: VoiceLab
Документация: [docs.voicelab.uz](https://docs.voicelab.uz), для ИИ-агентов: [llms.txt](https://docs.voicelab.uz/llms.txt), полный справочник: [llms-api.txt](https://docs.voicelab.uz/llms-api.txt).

Распознавание спрятано за интерфейсом `SttProvider { transcribe(audio, lang): Promise<{text, language}> }`. Начинаем с `GeminiStt` (аудио напрямую в Gemini, без отдельного сервиса). `VoiceLabStt` подключаем, если он выиграет тест. Ошибки распознавания не критичны: пациент видит итог «вот что я передам» и исправляет его.

### Шаг 1 (MVP): загрузка файла
```
MediaRecorder (webm/opus, ≤35 с) → POST /api/stt (наш сервер)
  → POST https://api.voicelab.uz/v1/stt   (multipart: audio, language, Idempotency-Key: UUID)
  ← 202 {id}
  → GET /v1/stt/transcriptions/{id}       каждые ~700 мс, пока status = completed | failed
  ← {transcript, language, segments}
  → DELETE /v1/stt/transcriptions/{id}    сразу удаляем аудио и текст у VoiceLab (анонимность)
```
- Авторизация: `Authorization: Bearer vlk_...`, ключ только на сервере. Нужны права `stt:write` и `stt:read`.
- Форматы: WebM/Opus из `MediaRecorder` подходит напрямую, а также MP3, WAV, M4A, OGG, FLAC. Минимум 0,5 секунды.
- Язык: передаём `uz`, `ru` или `en` по выбранному языку интерфейса. `auto` ненадёжен на коротких и смешанных фразах.
- Ошибки: на `429` ждём `Retry-After`, `402` означает, что кончились кредиты (тогда переключаемся на Gemini), `503` повторяем с тем же Idempotency-Key.

### Шаг 2 (если будет время): realtime для скорости
- Наш сервер получает билет: `POST /v1/ticket {"transport":"websocket","service":"stt"}` (нужно право `stt:realtime`, билет живёт около 2 минут).
- Браузер подключается к `wss://api.voicelab.uz/v1/stt/stream?ticket=...` и отправляет `start` с языком, затем сырой PCM 16 кГц моно s16le, затем `commit`. В ответ приходит `final` с текстом.
- `MediaRecorder` здесь **не подходит**: нужен `AudioWorklet` с пересэмплированием в 16 кГц PCM16.
- Одна фраза — максимум 35 секунд, промежуточных результатов нет.
- Домен сайта нужно разрешить в настройках VoiceLab, иначе получим `403 origin_forbidden`.

### Открытые вопросы (Сергей уточняет у VoiceLab)
1. Цена за минуту STT: в документации её нет, она указана в разделе Billing кабинета. Есть ли бесплатные кредиты для хакатона?
2. Где физически хранятся данные? Если в Узбекистане, это плюс для критерия S4 (закон о персональных данных).
3. Можно ли объявить их партнёрами на питче?

Бонус на потом: у VoiceLab есть TTS на узбекском. ИИ может зачитывать ответ вслух пожилым пациентам (пункт could).

## Контракт итогового разбора (JSON от Gemini)
```ts
type FeedbackAnalysis = {
  language: 'uz' | 'ru' | 'en' | 'mixed';
  title: string;                 // 1 строка для главврача
  summary: string;               // 2–3 предложения, без мата и ПД пациента
  translations: { uz: string; ru: string; en: string };
  category: 'staff_attitude' | 'cleanliness' | 'waiting' | 'food' | 'medicine' | 'informal_payment' | 'treatment' | 'facilities' | 'other';
  sentiment: number;             // -1..1
  urgency: 'low' | 'medium' | 'high' | 'critical';
  credibility: number;           // 0..100
  credibility_reasons: string[];
  when_text: string | null;      // «17.11, около 23:00»
  recommended_action: string;    // что сделать главврачу
  patient_reply: string;         // ответ пациенту на его языке
  is_spam: boolean;
  profanity: boolean;
};
```
Ответ проверяется через zod. Если JSON невалиден, делаем один повтор, затем используем безопасный запасной вариант.

## Правила для ИИ (системный промпт, кратко)
- Задаёт максимум 3 уточнения, только по фактам: когда, где, кто по должности, что хочет пациент. Не задаёт вопрос, если ответ уже есть.
- Никогда не спрашивает и не сохраняет имя, телефон, номер паспорта и диагноз пациента.
- Если пациент груб, признаёт эмоцию и возвращает разговор к фактам. В пересказе мата нет.
- Ответ пациенту тёплый и уверенный, но без обещаний результата (не пишет «врача накажут»).
- Оценивает достоверность: конкретика, согласованность, правдоподобие.
- Отвечает на языке пациента.

## База (Supabase)
```
hospitals(id, slug, name, city, is_public)
departments(id, hospital_id, name)
places(id, department_id, name, template)                     -- палата/регистратура/...
staff(id, hospital_id, department_id, full_name, position, user_id null)
qr_codes(id, token unique, place_id null, staff_id null, kind 'place'|'staff')
feedback(id, qr_id, place_id, staff_id null, rating, transcript, analysis jsonb, status,
         oath_accepted bool, counted bool, quarantined bool, quarantine_reason,
         device_id_hash, ip_hash, created_at, updated_at, deleted_at, published_at)
staff_rating(staff_id, rating numeric(2,1), counted_total, negative_30d, updated_at)
alerts(id, hospital_id, to_role 'doctor'|'chief'|'director', staff_id, kind, payload jsonb,
       delivered_at, read_at, created_at)
hospital_settings(hospital_id, chief_threshold default 5, director_threshold default 15)
feedback_messages(id, feedback_id, role, content, created_at)  -- история чата
replies(id, feedback_id, author_id, text, created_at)
hospital_summaries(hospital_id, summary jsonb, updated_at)
leads(id, hospital_name, contact_name, phone, email, message, created_at)
rate_events(key, created_at)                                   -- для лимитов
profiles(user_id, hospital_id, role 'doctor'|'chief'|'director'|'moderator', staff_id null)
```

### Рейтинг и эскалация
- `counted = credibility >= 60 and not quarantined and not is_spam and deleted_at is null`
- `rating` — взвешенное среднее оценок (1–5) засчитанных отзывов, округлённое до 0.1. Вес = `credibility/100 × затухание по времени` (через 90 дней вес вдвое меньше). Пока засчитанных отзывов меньше 5, показываем «мало отзывов».
- После записи отзыва считаем `negative_30d` (засчитанные, rating ≤ 2). Порог главврача или директора создаёт `alert`, если такого алерта за 30 дней ещё не было, чтобы не спамить.
- Алерты врачу собираются в пакет раз в сутки (Vercel Cron), без точного времени отзыва.

### Детектор всплесков
`detect_burst(qr_id, staff_id)` в Postgres. Считает отзывы за 2 часа и сравнивает с медианой за 14 дней. Карантин, если выполняется хотя бы одно:
- отзывов в 3 раза больше обычного и не меньше 3;
- 3 и больше отзывов с одного `ip_hash` или с устройств, созданных в последние 24 часа;
- похожесть текстов выше 0.6 (`pg_trgm similarity`).

В карантин попадает весь всплеск. Главврач снимает карантин вручную.

### Доступ (RLS)
- Аноним **ничего не читает и не пишет напрямую**. Всё идёт через `/api` с service-ключом на сервере.
- Главврач читает и меняет только отзывы своей больницы.
- Публичные страницы читают представление `public_feedback`: только `published_at is not null`, `counted = true`, не `informal_payment` и не `critical`, только пересказ.

## Безопасность
- **Лимиты** проверяются атомарно в Postgres-функции `check_rate(key, max, window)`:
  - устройство + QR: 2 в сутки, перерыв 10 минут
  - IP + QR: 15 в сутки
  - IP по всему сайту: 30 в сутки
- `ip_hash = HMAC(ip, daily_salt)`. Соль меняется каждые сутки, сырой IP нигде не пишется.
- `device_id` — случайный UUID в `localStorage`. В базе хранится его хеш.
- Turnstile проверяется на сервере перед любым вызовом Gemini, так что чужие запросы не тратят наши деньги.
- Отзыв без `oath_accepted = true` сервер отклоняет.
- Изменить или удалить отзыв можно, если совпал хеш `device_id`, статус `new` и прошло меньше 24 часов. Удаление мягкое (`deleted_at`), рейтинг пересчитывается.
- Врач видит только засчитанные отзывы о себе, без IP, устройства и точного времени.
- Длина сообщения не больше 1500 символов, голос не длиннее 90 секунд, не больше 6 сообщений в чате.
- Ключи (`GEMINI_API_KEY`, `VOICELAB_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET`, `IP_SALT_SECRET`) хранятся только в `.env` и в Vercel, `.env` добавлен в `.gitignore`.
- Защита от prompt injection: текст пациента передаётся в Gemini как данные внутри разделителей, а результат проверяется схемой.

## Закон
Персональные данные не собираем. В продакшене база должна находиться в Узбекистане по закону «О персональных данных». Supabase используем только для MVP, позже переносим на локальный Postgres.

## Скиллы при разработке
Перед работой открываем skill-router и выбираем по нему:
- компоненты shadcn
- анимации через `motion`
- проверка UI через `impeccable`
- скорость через `web-perf`
- база через `supabase-postgres-best-practices`
