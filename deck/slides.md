# Sayro: pitch deck content (12 slides)

For Otabek to style. Source of truth: `PRODUCT.md` (§15 outline, §10 numbers, §11 market) and `ROADMAP.md`.
Rules kept: ≤ ~25 words of on-slide text per slide (footnotes not counted), every number has its source or an **ASSUMPTION** label, demo data is labelled.
Pitch: 2 min + 1 min Q&A. Speaker cues follow the script in PRODUCT.md §13.

| # | Slide | Jury task (pts) |
|---|---|---|
| 1 | Nodira's ruined weekend | Story → Task 1 |
| 2 | Mission and vision | 1 Mission (15) |
| 3 | Value for 3 sides | 1 Mission (15) |
| 4 | Market size | 2 Market (15) |
| 5 | Alternatives and our wedge | 2 Market (15) |
| 6 | First 20 venues, first users | 2 Market (15) |
| 7 | Killer flow (live demo) | 4 Prototype (25) |
| 8 | Reality Gap + AI trip assistant | 6 New feature (15) |
| 9 | Trust Score and 3-layer verification | 4 Prototype (25) / 6 |
| 10 | Business model | 3 Business & financials (15) |
| 11 | 3-year numbers and KPIs | 3 Business & financials (15) |
| 12 | Roadmap, risks, ask | 5 Roadmap & risks (15) |

Charts: `deck/charts/` (regenerate with `python deck/make_charts.py`). Draft deck: `deck/Sayro.pptx` (regenerate with `python deck/make_deck.py`).

---

## 1. Nodira's ruined weekend · Story (Task 1)

**On slide (20 words)**
> Nodira picked a Charvak resort from Instagram.
> The room didn't match. The pool was closed.
> **25.8 M** leisure trips a year. Same gamble.

**Visual:** half-bleed photo of a mismatched room / closed pool (stock or staged, labelled "illustration"). Big stat callout "25.8 M".
**Footnote:** 25.8 M domestic leisure trips, Uzbekistan 2025: stat.uz, Tourism & Recreation 2025.
**Say (0:00):** script §13 opening, "Meet Nodira…".

## 2. Mission and vision · Task 1

**On slide (25 words)**
> **Sayro**: *know before you go.*
> Mission: give every Uzbek family proof, not ads, about a place before they travel there.
> Vision: the trust layer for recreation across Central Asia.

**Visual:** Sayro logo large, dark background; small line "from Uzbek *sayr*, a trip or outing". Phone frame with the mobile-first web app (screenshot placeholder: home screen).
**Numbers:** none.

## 3. Value for 3 sides · Task 1

**On slide (24 words)**
> **Travellers** (free): verified reviews, today's photos, refund guarantee.
> **Honest venues** (pay): verified badge, fair competition.
> **Tourism bodies** (pay): anonymised crowd and satisfaction data.

**Visual:** 3 columns with icons (family / building / government), each: pain → what Sayro gives → result (PRODUCT.md §3 table). Line under it: "Users free · venues and tourism bodies pay".
**Numbers:** none.
**Say (0:20):** "That's why we built Sayro…" (§13).

## 4. Market size · Task 2

**On slide (19 words)**
> 25.8 M leisure trips → ≈ 1.7 M Tashkent family trips to Bostanliq → ≈ 43 k families in Year 3.

**Visual:** `charts/tam_sam_som.png` (full width).
**Numbers and sources (all on the chart):**
- TAM 25.8 M domestic leisure trips/yr: stat.uz 2025.
- SAM ≈ 1.7 M family trips/yr (≈ UZS 1.7 T ≈ $140 M): 10 M Bostanliq visits (UzA, low end) × 60% from Tashkent (**ASSUMPTION**) ÷ 3.5 per family (derived: toshstat.uz population ÷ stat.uz SIAT households); UZS 1.0 M per trip (**ASSUMPTION**).
- SOM ≈ 43 k families (≈ 150 k MAU) = ≈ 2.5% of SAM, ≈ 4.7% of Tashkent households (**ASSUMPTION**).
**Footnote:** Bostanliq 12 M visitors in 2024 (president.uz); hokimiyat: 4× what the area can handle (Spot.uz). Visits, not unique people.
**Say:** "Our market: about 1.7 million family trips a year to Bostanliq from Tashkent, based on official statistics." (§13, 1:15)

## 5. Alternatives and our wedge · Task 2

**On slide (22 words)**
> Telegram groups, Instagram, Maps, 2GIS, OTAs: none proves a visit or shows today.
> Sayro: verified visits + today's reality + guarantee.

**Visual:** comparison grid. Rows: Telegram groups, Instagram, Google/Yandex Maps, 2GIS, Booking.com-type OTAs, local OTAs, **Sayro**. Columns: "Proof of visit", "Today's photos/status", "Refund guarantee". Sayro row highlighted, ticks only on Sayro (gaps per PRODUCT.md §11).
**Footnote:** "General characteristics of each channel; we did not audit these products." (required by PRODUCT.md)
**Q&A hook:** "Google tells you how busy it is; Sayro tells you if it's worth it, and every review is from a verified visit." (§12)

## 6. First 20 venues and first users · Task 2

**On slide (24 words)**
> 20 Bostanliq venues: 10 resorts, 5 cafés on the Charvak road, 5 family guesthouses.
> Free badge 3 months. Every QR = acquisition channel.

**Visual:** simple map of Bostanliq (Charvak, Chimgan, Amirsoy, Beldersay) with 20 pins (illustrative), + photo placeholder: QR stand at a reception.
**Numbers and sources:**
- Pitch ~80 venues, 1 in 4 says yes (**ASSUMPTION**).
- 250 new family guesthouses planned in 2025 (UzA).
- First 300 visits seeded by the team on 6 weekends (**ASSUMPTION**); 3 Telegram family-travel communities (not contacted yet).

## 7. Killer flow (live demo) · Task 4 (25 pts)

**On slide (13 words)**
> Search → Compare trust → Live crowd → Book with guarantee → Verified review → Next family

**Visual:** 6 real phone screenshots in a row, numbered 1–6 (Ask Sayro, compare, venue, booking, demo visit, reviews). Corner label "Demo data". Then switch to live demo (backup: `deck/backup_video_script.md`).
**Demo venue:** "Charvak Lakeview Resort", illustrative demo entry, not a real business; reviews and photos are seeded sample data.
**Numbers shown in demo (demo data, not stats):** Reality Gap 12 vs 62 (as in the app); "Crowd: Low, 12 min ago, 14 visitors"; budget under UZS 1.5 M.
**Say (0:40):** "Watch. Nodira asks…" (§13). The visit in the hall is a labelled demo (GPS is far from Charvak). **Do not post a review live:** it changes 8.6 and 12.

## 8. Reality Gap + trip assistant · Task 6

**On slide (24 words)**
> **Reality Gap**: the ad vs what visitors found this week.
> 0 = matches, 100 = totally different.
> Major gap triggers the refund review.

**Visual:** left: ad photo vs this week's visitor photo side by side, gap badge "12 · Matches" (green) and "62 · Major gap" (red); note "Visitors report a wide gap between the ad and this week". Right: screenshot of the Ask Sayro reply.
**Honesty:** the assistant reads our database (no LLM, never say Gemini); gap numbers are demo data and AI photo comparison is the next step; do not claim a photo shows a closed pool.
**Numbers:**
- Bands 0–15 Matches, 16–35 Some differences, 36+ Major gap.
- Category weights room 30%, pool/water 25%, facilities 20%, view 15%, food 10% (**ASSUMPTION**, tuned on pilot data).
- Refund trigger: Major gap + ≥ 3 independent verified visits within 48 h + guest claim → human review; venue gets 24 h.
- Evidence window: verified photos from the last 30 days.

## 9. Trust Score and 3-layer verification · Task 4 / 6

**On slide (22 words)**
> No visit, no review.
> QR rotating every 30 s + GPS + live in-app photo.
> Venues can't pay to change their Trust Score.

**Visual:** 3 icons in a row: QR → location pin → camera, each with "what it stops" (no visit / fake GPS / stock or AI photos). Below: shield "Trust firewall". Screenshot: the "I'm here" demo visit screen.
**Prototype today:** GPS check + phone photo + visit token. Rotating QR and Play Integrity are next.
**Numbers:**
- QR rotates every 30 s; GPS radius ~300 m (**ASSUMPTION**); Android Play Integrity against mock-location.
- 2 reviews/day per phone; one review per visit; burst quarantine.
- Trust Score 0–10 (as in the app) from verified visits only + AI credibility score 0–100 per review.

## 10. Business model · Task 3

**On slide (24 words)**
> Travellers: free.
> Venues: badge ≈ $29/mo, 8% on guaranteed bookings, labelled promoted slots.
> Tourism bodies: data reports.
> Never pay-for-score.

**Visual:** 4 price cards (badge, commission, promoted, data) + one "Free for travellers" card.
**Numbers (all ASSUMPTIONS, PRODUCT.md §10):**
- Badge: Basic UZS 200 k/mo, Pro UZS 500 k/mo, blended UZS 350 k ≈ $29.
- Commission 8% of booking value.
- Promoted slot UZS 400 k/mo, always "Sponsored", never affects Trust Score.
- Data report UZS 60 M per annual contract, from Year 2.
**Footnote:** UZS 350 k ≈ 3% of Tashkent monthly wage UZS 12.3 M (HBR.uz). FX 1 USD ≈ 12,100 UZS (HBR.uz, 10 Dec 2026).
**Say (1:15):** "Travellers pay nothing. Venues pay about 29 dollars a month…"

## 11. 3-year numbers and KPIs · Task 3

**On slide (21 words)**
> Revenue UZS 111 M → 882 M → 2.8 B.
> Profitable in Year 3: +668 M.
> Downside shown: half the bookings → Year 3 loss.

**Visual:** `charts/revenue_profit.png` (top, large) + `charts/kpis.png` (bottom strip).
**Numbers (PRODUCT.md §10, all ASSUMPTIONS):**
| | Y1 | Y2 | Y3 |
|---|---|---|---|
| Total revenue (UZS) | 111 M (≈ $9 k) | 882 M (≈ $73 k) | 2,838 M (≈ $235 k) |
| Total costs | 260 M | 1,020 M | 2,170 M |
| Profit / loss | −149 M (≈ −$12 k) | −138 M (≈ −$11 k) | +668 M (≈ +$55 k) |
| Venues listed / paying | 60 / 15 | 180 / 70 | 400 / 170 |
| MAU (end of year) | 15 k | 60 k | 150 k |
| Guaranteed bookings | 400 | 4,000 | 15,000 |
- Commission is 63% of Year-3 revenue; downside (half the bookings): Year 3 ≈ UZS 1.9 B revenue, ≈ −UZS 230 M.
- KPIs at Month 12: 150 verified reviews/week (**ASSUMPTION**), 15,000 MAU, 60 / 15 venues, < 5% fake reviews reaching public, 70% venues with a visitor photo ≤ 7 days old.
**Say (1:40):** "Year 3 revenue: 2.8 billion soums…"

## 12. Roadmap, risks, ask · Task 5

**On slide (25 words)**
> Bostanliq → Samarkand, Bukhara, Fergana → Kazakhstan, Kyrgyzstan.
> Ask: ≈ $24 k to break-even in Year 3.
> **Sayro: know before you go.**

**Visual:** `charts/roadmap.png` on top; below, 5 small risk chips with one-word answers:
- Fake reviews → verified visits only
- Cold start → seed 30 places, free badge
- Venue pushback → right of reply, no pay-to-hide
- Privacy → coordinates deleted after check, faces blurred
- AI errors → human review on money and bans
**Numbers:** funding need = peak cumulative loss ≈ UZS 287 M ≈ $24 k (PRODUCT.md §10); grants, pre-seed or accelerator prize. Phase exits per ROADMAP.md (chart).
**Say (1:55):** "Sayro: know before you go."

---

## Number check (every figure → source)

| Figure | Where in PRODUCT.md / ROADMAP.md | Type |
|---|---|---|
| 25.8 M leisure trips; 137.7 M total trips | §11, stat.uz | sourced |
| 10–12 M Bostanliq visits; 12 M in 2024 | §11, UzA; president.uz | sourced |
| 4× capacity | §11, Spot.uz | sourced |
| 3.5 per household | §11, derived toshstat.uz ÷ stat.uz SIAT | derived |
| 60% from Tashkent; UZS 1.0 M per trip | §11 | ASSUMPTION |
| SAM ≈ 1.7 M family trips, ≈ UZS 1.7 T ≈ $140 M | §11 | derived from above |
| SOM ≈ 43 k families, 150 k MAU, 2.5%, 4.7% | §11 | ASSUMPTION |
| 250 family guesthouses | §11, UzA | sourced |
| 80 pitched, 1 in 4, 300 seeded visits | §11 | ASSUMPTION |
| UZS 200 k / 500 k / 350 k ≈ $29; 8%; 400 k; 60 M | §10 | ASSUMPTION |
| UZS 12.3 M Tashkent wage; FX 12,100 | §10, HBR.uz | sourced |
| 3-year model, 287 M ≈ $24 k, downside | §10 | ASSUMPTION |
| KPIs | §10 / ROADMAP | targets (150/week ASSUMPTION) |
| 30 s QR, ~300 m GPS, 2 reviews/day | §4 | design (300 m ASSUMPTION) |
| Reality Gap bands, weights, 48 h / 3 visits / 24 h | §6 | design (weights ASSUMPTION) |
| Reality Gap 12 vs 62; Trust Score 0–10 | app seed data (PRODUCT.md §8 / §6 still say 48 and 0–100) | demo data |

Arithmetic re-checked: revenue lines sum to 111 / 882 / 2,838; costs to 260 / 1,020 / 2,170; profit −149 / −138 / +668; peak cumulative loss 287 M; SAM 10 M × 0.6 ÷ 3.5 = 1.71 M; SOM 150 k ÷ 3.5 = 42.9 k. (`make_charts.py` asserts the model sums.)

## Open flags for Otabek
- PRODUCT.md §6 notes the organizers' mock card used "Trust score 8.7/10, Reality gap 6%"; the app and the deck now use Trust Score 0–10 and Reality Gap 0–100%. PRODUCT.md still says Trust 0–100.
- Roadmap puts the AI trip assistant in Month 10–18, but today's Ask Sayro is a database search, not an LLM. Say so if asked.
