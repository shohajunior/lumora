# Sayro: Roadmap

**Sayro**: from the Uzbek *sayr* (a trip or outing). Tagline: *Know before you go.*
Two parts: **A. Today's hackathon timeline** (13 Dec 2026, Tashkent time) and **B. The product roadmap** (Task 5, 15 pts).
Team roles are defined in [TEAM.md](TEAM.md); the plan is in [PRODUCT.md](PRODUCT.md).

---

## A. Today: hackathon timeline

Hard targets: **feature freeze 15:00**, demo works around 15:00, **deck done 15:30**, two rehearsals, submission, pitch slots until 18:00.
Exact submission and pitch times were not in the case file. Use the organizers' schedule and move the last blocks to fit.

| Time | Block | Otabek, team lead / speaker | Muhammadali, deck (Claude Code) | Shohjahon, support dev (OpenCode) | Azizbek, tech lead |
|---|---|---|---|---|---|
| **11:45–12:15** | Kickoff & setup | Read PRODUCT.md; start the Sayro logo and visual style (colours, type) | Read PRODUCT.md §15 slide outline; on branch `deck`, start deck skeleton, 12 slides | Clone repo, create branch `rebrand`; start MedOvoz → Sayro text swap | Create branches; Supabase schema for venues / check-ins / reviews; deploy a baseline preview |
| **12:15–13:15** | Core build | Logo in progress; review the first built screens (mobile + desktop) | Slides 1–6 content (story, mission, value, market, alternatives, first venues) | Seed data for ~6 real Tashkent-region venues (Charvak, Chimgan, Amirsoy, Bostanliq), **labelled demo data** | Home/search screen + venue page wired to Supabase; Trust Score fields |
| **13:15–14:00** | Killer flow | Review built screens; fix list to devs | Slides 7–9 (killer flow screens, Reality Gap + assistant, verification) with real screenshots | i18n (English + Uzbek), status chip labels | Verification flow: QR scan → GPS check → live photo → "Verified visit"; booking with guarantee (demo mode) |
| **14:00–14:30** | Wow features | Pitch script practice (PRODUCT.md §13); prep jury Q&A (§14) | Slides 10–12 (business model, 3-year numbers, roadmap/risks/ask) + charts; draft pptx and backup demo script; **content done 14:30**, hand to Otabek | Pricing section; Open-Meteo weather chip; **all support tasks done 14:30** | AI trip assistant with tool calling (Gemini, fallback Z.ai glm-4.5-flash); Reality Gap display |
| **14:30–15:00** | Integrate & freeze | Final design check on mobile + desktop; decide what is in the demo | Put latest screenshots into the deck | Polish and small bugs; "demo data" label in footer | End-to-end test of the 6-step flow; deploy; **record 60-s backup video** |
| **15:00** | **Feature freeze** | Sign off the demo | — | Stop code changes | Tag the frozen build; no new features |
| **15:00–15:30** | Deck finish | Final pptx design; approve deck content and visuals | **Final deck 15:30**: all 6 tasks, screens not text walls | Help with screenshots | Fix only demo-breaking bugs |
| **15:30–15:50** | **Rehearsal 1** | Delivers full 2-min pitch + demo | Time it; note slides that lag | Runs the demo on the phone | Runs the demo / backup video ready |
| **15:50–16:10** | Fix & polish | Adjust script timing | Apply rehearsal notes to deck (with Otabek) | Small copy fixes only | Demo-breaking fixes only |
| **16:10–16:30** | **Rehearsal 2** | Full run incl. 1-min mock Q&A from teammates | Time it; check every task is on a slide | Mock jury questions | Mock jury questions (tech / verification) |
| **16:30–17:00** | Submission | Final yes on deck + demo link | Check deck opens and numbers/sources are right; export PDF | Check links, demo URL works on mobile data | Deploy final, check demo URL, backup video stored |
| **17:00–18:00** | Pitch slots | Pitch + jury Q&A | Support on stage / logistics | Support on stage / logistics | Support on stage / demo device |

**Freeze rule:** after 15:00 only demo-breaking bug fixes, approved by Azizbek and the team lead.

---

## B. Product roadmap (Task 5)

### Phases

| Phase | What ships | Exit goal |
|---|---|---|
| **Month 0–3: MVP** | Mobile-first web app: verified-visit reviews (rotating QR + GPS + live photo) for 30 places in Bostanliq; venue onboarding (venue opens the QR page at reception); basic Trust Score | 30 venues, 500 verified reviews (**ASSUMPTION**), 10 venue interviews on price |
| **Month 4–9: Live & trust** | Live status chips and today's photos; crowd level (check-ins + Google crowd data as extra input); weather via Open-Meteo; Play Integrity; CLIP photo similarity; AI fake-review detection; **Reality Gap v1** on 5 photo categories; first paid badges | 60 venues, 15 paying, 5k MAU |
| **Month 10–18: Booking & assistant** | Booking with guarantee (escrow via licensed payment partner); promoted listings (labelled); **AI trip assistant**; venue dashboard; first data report pilot | 120 venues, 400 bookings per year run-rate, first hokimiyat pilot |
| **Month 18–36: New regions** | Expansion to **Samarkand, Bukhara, Fergana** (same QR + location + photo model, tourist-heavy; Samarkand has the most tourist firms outside Tashkent: 173, [stat.uz](https://stat.uz/img/press-relizlar/development-of-tourism-and-recreation_p85575.pdf)) | 400 venues across 4 regions |
| **Year 3+: Neighbours** | **Kazakhstan** (Almaty mountains) and **Kyrgyzstan** (Issyk-Kul): same web-based trust layer, localised language (RU/KZ/KY). Phase 2 live layer: venue cameras. | 1 pilot city each, subject to local partner and legal review |

### KPIs (targets at Month 12)

| KPI | Target |
|---|---|
| Verified reviews per week | 150 (**ASSUMPTION**; ≈ 10 per venue per month on 60 venues) |
| Monthly active travellers | 15,000 |
| Venues listed / paying | 60 / 15 |
| Share of reviews flagged as fake (and blocked) | tracked, goal < 5% reaching public; refund claims upheld < 3% of bookings |
| Photo freshness: venues with visitor photo ≤ 7 days old | 70% |

### How we reach new users
QR at venue receptions; Telegram communities; "verified spot of the week" posts; reviewers share a proof card to Instagram stories; partner with local hokimiyat tourism offices for city-wide rollout.

### Risks and mitigations

| # | Risk | Mitigation |
|---|---|---|
| 1 | **Venues post fake reviews** | Reviews only after a verified visit: 30-second rotating QR signed by the server + GPS + Play Integrity + live in-app photo. AI flags bursts, duplicate text, same-device clusters, and reviewers linked to venues. Violators lose the badge publicly |
| 2 | **Cold start (no reviews, no users)** | Seed 30 places ourselves on 6 weekends; free badge for 3 months; Telegram community partnerships; start with one district only; venues without QR still get GPS + photo reviews |
| 3 | **Venue pushback (bad scores)** | Right of reply on every review; Reality Gap framed as a "fix list"; dashboard shows how to improve; honest venues get a competitive edge; no pay-to-hide, ever |
| 4 | **Privacy (photos, location)** | Location used only at check-in, not stored after verification (precise coordinates deleted after check); faces auto-blurred in photos; consent screen in Uzbek/Russian; data minimisation; review the national personal-data law with a lawyer before launch (not yet done) |
| 5 | **AI errors (wrong Reality Gap, false fake flag)** | AI never decides alone on money or bans: refunds and bans get human review; show confidence level and the photo evidence; users can appeal; log every decision; start by showing AI as "advisory" in Month 4–9 |

## Mid thinking (13 Dec, during the hackathon)

Not in today's demo. Parked so we don't invent a second design.

- The live app is MedOvoz with the same screens, type, and green/honey palette. Sayro is a reskin of the copy, not a new UI.
- Hospital words still sit inside the review chat, admin labels, and legal pages. Swap those to venue / visit after the pitch, without touching layout.
- The Sayro API is a Worker plus D1 database `sayro-venues`. It does not port the old hospital chat. Supabase stays for the MedOvoz review flow until that is moved on purpose.
- Reality Gap, GPS check, live camera, and the trip assistant are new lines on the venue page and the chat we already have. They are not a new site.
- `GET /api/venues`, venue status (Open-Meteo), reviews, bookings, and `POST /api/assistant` read D1. The existing list still calls `/api/public/hospitals`, which is the same table. If the worker is down, the page falls back to `shared/places.ts`. Rows are labelled demo.
- Do not commit `.env`. The old MedOvoz repo has one in git. This repo must not.
