# MedOvoz

Anonymous patient feedback for hospitals, collected through a QR code and mediated by an AI.

A patient scans a code in a ward, at the reception desk or on a doctor's door, rates the visit and describes what happened, by text or voice. The AI asks the few follow-up questions a hospital would need to act on the complaint, checks that the story is plausible, and hands the chief physician a short card with the gist and a suggested action. Nobody is asked for a name, a phone number or a diagnosis.

Live: <https://medovoz.vercel.app>

Built for the National AI Hackathon (Tashkent, 17-19 November 2026), Medicine track. Uzbek, Russian and English are supported throughout.

## What it does

- **Patient flow.** QR, one-tap rating, chat with the AI (text or voice, at most three clarifying questions), a confirmation screen showing exactly what will be sent, a sworn statement that the report is true, and a reply. Scanning the same code again from the same phone shows "My reviews", where a review can be edited or deleted while it is still new.
- **Chief physician's cabinet.** Live feed over Supabase Realtime, a "needs attention" queue, review cards with the original text (profanity masked), status tracking, AI-drafted replies, weekly AI report, printable QR posters.
- **Doctors.** Per-doctor rating from counted reviews, escalation to the chief physician and then to the director when negative reviews pile up, and a doctor cabinet where doctors see a daily digest and can answer reviews about themselves.
- **Public hospital pages.** Rating, an AI summary of what patients praise and complain about, and anonymised retellings of counted reviews.
- **Manipulation resistance.** Burst detection with quarantine, credibility scoring, rate limits and bot checks. Quarantined reviews are kept and visible to management, but never reach a rating.

## How a review travels

```
QR /q/:token
  GET  /api/qr/:token          resolve hospital, department, place or doctor
  POST /api/session            Turnstile check + quota check (no write), returns a signed 30 min session token
  POST /api/chat    (stream)   follow-up questions
  POST /api/stt                voice to text, if the patient spoke
  POST /api/feedback/preview   structured analysis, returned with an HMAC signature
  POST /api/feedback           oath, quotas and signature verified, row written, reply returned
        |- Supabase Realtime   -> live feed in the cabinet
        |- burst detector      -> quarantine flag
        '- rating + escalation -> alerts to chief / director
```

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 19, TypeScript, Vite 8, React Router 8 |
| UI | Tailwind CSS 4, shadcn/ui on Base UI, Lucide icons |
| i18n | i18next, locale files for `uz`, `ru`, `en` with a test that keeps the key sets identical |
| API | Vercel Functions (`api/`), region `fra1`, request and response shapes validated with zod 4 |
| Data | Supabase: Postgres, row level security, Realtime, Auth for staff |
| AI | Anthropic Claude (Haiku 5.5 for the chat, Sonnet 5.5 for the structured analysis), Gemini as the fallback. Chosen by `AI_PROVIDER` |
| Speech-to-text | VoiceLab (Uzbek, Russian, English), with Gemini as the fallback. The recording and its text are deleted from VoiceLab right after transcription. Chosen by `STT_PROVIDER` |
| Bot protection | Cloudflare Turnstile, verified on the server before any model call |
| Tooling | Vitest, oxlint, `tsc -b` |

## Design decisions worth knowing

**The browser never talks to the database about reviews.** Anonymous clients can neither read nor write tables. Everything goes through `api/`, which holds the service key. Staff read through RLS-scoped access limited to their own hospital, and public pages read a view that only exposes counted, non-critical, anonymised reviews.

**Model output is untrusted input.** The analysis is validated against a zod schema, retried once, and replaced by a deterministic fallback if it still fails. The preview result is signed together with the QR, device, rating and transcript, so a client cannot raise its own credibility score between preview and submit. Patient text reaches the model as delimited data, not as instructions.

**Privacy by construction.** Phone numbers, passport numbers and emails are stripped server-side before the text goes anywhere, and profanity is masked in retellings. Raw IP addresses are never stored: only an HMAC with a salt that rotates daily. The device id lives in `localStorage` and is stored hashed. Losing `localStorage` means losing access to your own reviews, which is the intended price of anonymity.

**Abuse is handled in layers.**
- Quotas per device and QR, per IP and QR, and per IP site-wide, checked atomically in Postgres.
- A burst detector compares a two hour window with a 14 day baseline per doctor or place, separately for negative and positive reviews, and also flags many reviews from one network or with near-identical text. A whole burst is quarantined, and a chief physician can release it.
- A review counts toward a rating only if credibility is at least 60, it is not quarantined, not spam and not deleted.

**Doctor ratings are built to be hard to game and hard to turn against a patient.** The rating is a credibility-weighted average with time decay. Five counted negative reviews in 30 days alert the chief physician, fifteen alert the director, and a repeat alert is suppressed. Doctors see feedback about themselves without exact timestamps (the view truncates to the day), so a small clinic cannot work out who wrote what from the appointment time. A daily cron job turns the day's reviews into one digest per doctor, with counts and the main topic only.

## Repository layout

```
api/        Vercel Functions: thin HTTP handlers
server/     Domain logic with no framework imports: rate limits, burst detection,
            rating, PII and profanity filters, AI providers and prompts, schemas
src/        The SPA
  pages/        public pages, patient page, admin screens
  features/     patient flow state machine and voice recorder, admin data hooks
  components/   shared UI
  i18n/         locales and language detection
supabase/   SQL migrations (schema, RLS, rate limits, realtime) and seed
scripts/    demo data seed, production smoke test
docs/       specs: product, design, tech, testing, pitch
```

## Getting started

Developed on Node.js 24. You need a Supabase project.

```bash
git clone https://github.com/shohajunior/medicine-project.git
cd medicine-project
npm ci
cp .env.example .env     # then fill in the values below
npm run dev
```

`npm run dev` serves the SPA only. The `api/` routes are Vercel Functions, so use `vercel dev` to run the full stack locally. The staff login needs the `VITE_SUPABASE_*` variables at load time.

Apply the migrations in `supabase/migrations/` in order (Supabase CLI or the SQL editor), then optionally load demo data with `npm run seed:demo`.

### Environment

| Variable | Used by | Notes |
|---|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | browser | staff sign-in and Realtime only |
| `VITE_TURNSTILE_SITE_KEY` | browser | Cloudflare test keys work in development |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | server | service key, never exposed to the client |
| `TURNSTILE_SECRET` | server | |
| `IP_SALT_SECRET`, `SESSION_SECRET` | server | HMAC keys for IP hashing and signed tokens |
| `CRON_SECRET` | server | authorises the Vercel Cron calls (daily doctor digest, weekly hospital summaries). Without it they return 401 |
| `ANTHROPIC_API_KEY` | server | optional model overrides: `ANTHROPIC_MODEL_FAST`, `ANTHROPIC_MODEL_MAIN` |
| `GEMINI_API_KEY` | server | optional model overrides: `GEMINI_MODEL_FAST`, `GEMINI_MODEL_MAIN` |
| `AI_PROVIDER` | server | `claude` or `gemini`. If unset, Claude is used when its key exists. An unknown value is an error, not a silent default |
| `VOICELAB_API_KEY` | server | speech-to-text, needs the `stt:write` and `stt:read` scopes |
| `STT_PROVIDER` | server | `voicelab` or `gemini`. If unset, VoiceLab is used when its key exists, with Gemini as the fallback |

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | type-check, then production build |
| `npm test` | unit tests (Vitest) |
| `npm run lint` | oxlint |
| `npm run seed:demo` | load the demo hospital with doctors and reviews (`-- --reset` removes it) |
| `npm run seed:hospitals` | add four more demo hospitals with reviews. `node scripts/seed-hospitals.mjs --dry-run` builds the data without a database |
| `npm run smoke` | end-to-end check against a deployed instance. Needs real keys and spends AI quota, so do not run it from a shared venue network |

## Testing

Unit tests sit next to the code (`server/**/*.test.ts`, `src/**/*.test.ts`) and cover the parts that carry the product's promises: quotas, burst detection, rating and escalation, PII and profanity filtering, AI schema handling and fallback, signature verification, and locale key parity. The live-model test is skipped unless keys are present.

## Deployment

Vercel, with `vercel.json` pinning functions to `fra1` (next to the Supabase project) and a 30 second limit, and rewriting every non-API path to the SPA. It also schedules two crons: the doctor digest (daily, 04:00 UTC) and the refresh of public AI summaries (Mondays, 03:00 UTC). Both authenticate with `CRON_SECRET`.

## Known limitations

- Production use in Uzbekistan will require hosting the database inside the country under the personal data law. Supabase in Frankfurt is an MVP choice.
- Visit verification (one-time visit codes, rotating QR plates) is designed but not built. Today the defence against fabricated reviews is quotas, quarantine and AI credibility scoring.
- Status, open issues and decisions are tracked in [roadmap.md](roadmap.md). Specifications live in [docs/](docs/README.md).

## License

GPL-3.0, see [LICENSE](LICENSE).
