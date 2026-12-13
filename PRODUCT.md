# Sayro: Product Plan

**Sayro**: from the Uzbek *sayr* (a trip or outing), with a futuristic **-o** ending, in the same style as our earlier app **MedOvoz**.
**Tagline:** *Know before you go.*
**Form:** web app (responsive, mobile-first website).
**Event:** Lumora × Samsung IT Case Competition, Tashkent, 13 Dec 2026. Case C: *Trusted Recreation Information*.
**Pitch:** 2 min + 1 min jury Q&A. **Demo must work around 15:00 (Tashkent).**

> How to read this doc: it is the single source of truth for the plan. Every number comes from the business pack, with its source link; anything we estimated is labelled **ASSUMPTION**. Don't add numbers that aren't here.

### The case in 4 lines
- Families choose resorts, guesthouses and recreation zones by ads and Instagram photos. On arrival the room doesn't match, the pool is closed, the beach is crowded.
- Reviews on maps and in Telegram groups can be fake or bought.
- Nobody shows what a place is like **today**: crowds, water, roads, real prices.
- Challenge: give people reliable, current and honest information about recreation destinations.

| Task | What | Points |
|---|---|---|
| 1 | Mission, vision, value proposition | 15 |
| 2 | Market & target users | 15 |
| 3 | Business model & financials | 15 |
| 4 | **Prototype & "killer flow"** | **25** |
| 5 | Roadmap, growth & risks | 15 |
| 6 | One new / differentiating feature | 15 |

Judges' warnings: no generic "TripAdvisor clone", no unsupported figures, no text-wall slides. **Do:** use real Tashkent-region destinations, write the assumption next to every number, show one flow working end to end.

---

## 1. The problem: Nodira's story

**Nodira, 36**, mother of two in Tashkent. She spends hours in Instagram and Telegram groups planning a weekend trip. On her last trip she picked a resort at Charvak, drove an hour with the kids, and found **the room didn't match the photos and the pool was closed**. She had no way to know which reviews were real. Her weekend, and her money, gone.

Honest venues lose too: guests go to places with better-edited photos and bought reviews.

## 2. The solution

Sayro is a web app (responsive, mobile-first) where you can see **what a place is really like today**, before you go:

1. **Verified reviews only.** You can review only after a verified visit (3-layer verification, section 4).
2. **Today's reality.** Visitor photos from today, a crowd level, live status (pool open? road OK?), weather.
3. **Trust Score** for every venue, built from verified visits.
4. **Reality Gap**: AI compares the venue's ad photos with what visitors photographed recently.
5. **Book with a guarantee**: refund if the place is materially different from its advertised photos.
6. **AI trip assistant**: just ask "quiet place near Charvak this Saturday, kids, pool must work", and it checks everything and prepares the booking.

- **Mission:** Give every Uzbek family proof, not ads, about a place before they travel there.
- **Vision:** "Every family in Uzbekistan knows what a place is really like before they go." Then: the trust layer for recreation across Central Asia.

## 3. Users: who uses it, who pays

| For | Pain today | What Sayro gives | Result |
|---|---|---|---|
| **Travellers** (Nodira) | Photos lie, pool closed, no way to tell real reviews | Only verified-visit reviews, today's photos, crowd level, Trust Score, Reality Gap, booking with refund guarantee | Decide in 3 minutes, no ruined weekend |
| **Honest venues** | Lose guests to places with better-edited photos and bought reviews | Verified badge, proof they match their photos, a guest stream that trusts them, a dashboard showing what guests flag | More direct bookings, fair competition |
| **Tourism bodies / hokimiyat** | No near-real-time view of crowding or service quality | Aggregated, anonymised crowd and satisfaction reports | Better planning, fewer overloaded roads |

**Who uses / who pays:** travellers use it free; venues pay (badge, commission, promoted slot); tourism bodies pay for data reports.

## 4. How verification works: "3-layer verification: QR + location + photo"

| Layer | How | What it stops |
|---|---|---|
| **1. Rotating QR** | A QR code on **any tablet or phone at the venue's reception**. It is just a web page the venue opens itself: about 5-minute setup, nothing to install. The code **rotates every 30 seconds** (like a 2FA code), so a screenshot from home is useless. | Reviews from people who were never there |
| **2. Location** | The phone's built-in GPS check (within ~300 m, **ASSUMPTION**), plus **Android Play Integrity** to flag fake-GPS (mock-location) apps and rooted phones. | Fake-GPS spoofing |
| **3. Live photo** | **In-app camera only** (no gallery uploads). The photo is compared against the venue's reference photos with **CLIP image similarity**, plus an **AI-generated-image check** and a check for stolen pictures. | Stock / downloaded / AI-generated photos |

**Why not IP checks?** Dropped. Mobile IPs in Uzbekistan are shared across a whole carrier, so IP proves nothing and would block honest users.

**Extra defences (mostly already in MedOvoz):** one review per visit; reviews tied to bookings get a "booked here" badge; AI flags copy-paste or bot-like text; limit of 2 reviews/day per phone; **burst quarantine** for sudden floods of reviews; new or throwaway accounts count less in the Trust Score.

**Venues that refuse the QR:** they still get listed and reviewed via **GPS + photo**, just without the **"QR-verified"** badge. Honest places want the badge because it brings customers, and a place refusing it is a signal users notice. No venue can block Sayro.

## 5. The live layer

Satellites are **not** used: free ones are too coarse (and pass every few days), sharp live ones are too expensive.

| Signal | Source |
|---|---|
| Today's photos | Visitor check-in photos, stamped with location and time |
| Crowd level (Low / Medium / High) | Recent check-ins (last few hours) + photo density |
| Status chips | Venue or visitors report: pool open/closed, road OK, water clear, parking full, restaurant open |
| Weather | Free **Open-Meteo** API |
| Extra crowd input | Google crowd data (Popular Times style), where available |

**Phase 2:** venue cameras.

## 6. Trust Score and Reality Gap

**Trust Score (0–100 per venue)**
- Computed from **verified visits only**, plus the AI credibility score on each review (0–100, from MedOvoz).
- **Trust firewall (innovation point):** venues cannot pay to change it, hide a review, or buy a better Reality Gap. Promoted listings are labelled and never affect it. Public "how we score" page + audit log.

**Reality Gap (our new feature, Task 6)**
One line: an AI that compares what a venue *advertises* with what visitors *photographed this week*, and shows a single score: **0 = matches, 100 = totally different**.

1. **Reference set:** the venue's advertised photos (listing + Instagram), tagged by category: room, pool, beach/water, food, view, facilities.
2. **Evidence set:** in-app camera photos from verified visits in the last 30 days (no gallery uploads).
3. **Vision model** checks each category two ways: (a) visual similarity between ad and visitor photos; (b) specific claims: "pool has water", "room has balcony", "beach not crowded".
4. **Score:** weighted sum of per-category mismatch (weights: room 30%, pool/water 25%, facilities 20%, food 10%, view 15%; **ASSUMPTION**, tuned on pilot data). Bands: **0–15 Matches, 16–35 Some differences, 36+ Major gap**.
5. **Explainable output:** "Pool: closed in 3 of 3 recent visits. Room photos: 2 of 3 match." The user sees both photos, not just a number.
6. **Refund trigger:** Major gap + at least 3 independent verified visits within 48 hours + guest claim with in-app photos → human review; the venue gets 24 hours to respond.

Why it matters: it answers the case's exact pain ("the room didn't match the photos and the pool was closed"), it is hard to fake (needs real visitors on site), and it anchors the booking guarantee with evidence.

The organizers' own mock card showed: "Trust score 8.7/10, Reality gap 6%, Live crowd Medium, 312 verified reviews". Most teams may build that card, so **our demo hero is the AI trip assistant**.

## 7. The AI trip assistant (our differentiator)

The user types: **"quiet place near Charvak this Saturday, kids, pool must work"**.
The LLM calls our app's own tools, which run inside our backend over our own data (no extra server or VM):

| Tool | What it returns |
|---|---|
| `search_venues(area, dates, party, ...)` | Matching venues with Trust Score, Reality Gap, price |
| `get_venue_status(id)` | Crowd level, status chips, weather, last update |
| `get_reviews(id)` | Verified reviews, AI credibility scores |
| `book_venue(id, dates)` | Prepares a booking draft; **the assistant never books or pays without a tap from the user** |

**Models:** **Gemini free tier** is the main model; fallback to **Z.ai `glm-4.5-flash`**, which we tested with tool calling.

## 8. The killer flow, screen by screen (Task 4, 25 pts)

The case's 6-step traveller journey = 6 core screens. Demo venue: **"Charvak Lakeview Resort"**, an *illustrative* resort on the Charvak reservoir (Bostanliq district), a demo entry, not a real business. All demo reviews and photos are seeded sample data, labelled as such.

| # | Case step | Screen | Charvak example |
|---|---|---|---|
| 1 | Searches for a weekend place | Header "Where this weekend?", filters: area (Charvak / Chimgan / Bostanliq / Amirsoy), dates, family size, budget, "open today, verified only". Result cards: today's photo, Trust Score, Reality Gap, crowd dot, price. Sponsored cards labelled and in a separate row. | Nodira picks Charvak, Sat–Sun, 2 adults + 2 kids |
| 2 | Compares trust scores & today's photos | 2–3 venues side by side: Trust Score /100, Reality Gap, verified visits (30 days), last visitor photo with timestamp, price. Row "Advertised vs Today": ad photo left, this week's visitor photo right, AI note. Warning tags. | One resort Reality Gap 12 (green) vs another 48 (red); "Pool reported closed by 3 visitors on Sat 12 Dec" |
| 3 | Checks live crowd & status | Crowd meter from last 3 hours of check-ins + photo density ("12 min ago, 14 visitors"); status chips; weather strip (Open-Meteo); button "Ask Sayro Assistant". | "Crowd: Low", "Pool open", "Road OK", Saturday forecast |
| 4 | Books with a guarantee | Summary, "Sayro Guarantee: money held until check-in day ends"; escrow via a licensed payment provider (to be integrated). "If the place is materially different from its advertised photos, send 3 photos within 24 hours. We review and refund." | Nodira books in demo mode |
| 5 | Leaves a verified review after the visit | Scan the rotating QR → "Location confirmed ✓" → live photo → 20-second form: rate room, cleanliness, service, value; up to 3 in-app photos; tick status chips. Badge: "Verified visit, 14 Dec". | She scans the QR at reception, posts a review with a photo |
| 6 | Next family chooses better; venue improves | Traveller side: next family sees the updated Trust Score and photos. Venue dashboard: "Top issue this week: pool heating (7 mentions)", Reality Gap trend, reply box. | Venue fixes the pool and re-uploads photos to improve its gap |

### Demo script (90 seconds, live)
1. Open the Sayro web app on a phone. Ask the assistant: "Weekend at Charvak with 2 kids, not crowded, under 1.5 M." (5 s)
2. Show 3 results. Open **Compare**: Reality Gap 12 (green) vs 48 (red), visitor photo from yesterday. (20 s)
3. Open the green venue: crowd "Low, 12 min ago", pool open. (10 s)
4. Tap **Book with guarantee**, show the guarantee line, confirm in demo mode. (15 s)
5. Switch to "after the visit": scan the QR (on a phone/printed sheet), location ✓, post a verified review with a photo. (20 s)
6. Venue dashboard: the new review and photo appear, Trust Score ticks up. (10 s)
7. Second phone: the next family sees it. End. (10 s)

**Backup:** record this flow as a 60-second screen video before 15:00; if Wi-Fi dies, play it.

## 9. What we reuse from MedOvoz vs what we build new

MedOvoz ([medovoz.vercel.app](https://medovoz.vercel.app)) is our earlier app. It already has: **QR feedback, AI credibility score 0–100, burst quarantine, 2 reviews/day per phone, and a 30s rotating-QR demo.**
**Stack:** Vite + React 19 + TS, Tailwind 4 + shadcn, Supabase, Vercel serverless `/api` (chat, session, qr/[token], public, admin/quarantine, cron), @google/genai, i18next, qrcode, react-router.

The big difference: MedOvoz sends **private** complaints to a hospital's head doctor; Sayro shows **public** reviews to travellers before they go.

| Reuse from MedOvoz | Build new for Sayro |
|---|---|
| QR scan + rotating QR (token signed by server) | Rebrand: MedOvoz → Sayro; hospital / ward / doctor → resort / zone / venue; QR poster "ward 214" → "Charvak Lakeview reception" |
| AI credibility score 0–100 on reviews | **Home / search screen**: list of resorts (Charvak, Chimgan, Amirsoy, Bostanliq) with Trust Score, Reality Gap, crowd level, "updated 2h ago" |
| Burst quarantine, 2 reviews/day per phone | **Compare screen** and **venue page**: today's photos, status chips, weather, verified reviews, "Book with guarantee" |
| Voice/text review flow and AI review cards | **GPS check + Play Integrity + live camera photo + CLIP similarity** on top of the QR |
| Supabase schema patterns, Vercel `/api`, i18next, Gemini integration | **Public reviews** for travellers; head-doctor dashboard → **venue dashboard** |
| | **Trust Score, Reality Gap, crowd level, booking with guarantee** |
| | **AI trip assistant** with tool calling |
| | **Pricing section**: venue badge + 8% on bookings |

If asked about reuse: "We built on our own earlier verification engine."

## 10. Business model (Task 3)

| Stream | Who pays | Price |
|---|---|---|
| Free for travellers | no one | UZS 0 |
| Verified-badge subscription | Venues | Basic UZS 200,000/mo; Pro UZS 500,000/mo. Blended **UZS 350,000/mo ≈ $29** (**ASSUMPTION**) |
| Booking commission | Venue, on guaranteed bookings | **8%** of booking value (**ASSUMPTION**) |
| Promoted listings | Venues | UZS 400,000/mo per slot (**ASSUMPTION**), always labelled "Sponsored", **never affects Trust Score or ranking by score** |
| Data reports | Tourism committee, hokimiyat, resort developers | UZS 60 M per annual contract (**ASSUMPTION**), counted from Year 2 |

Price sanity check: UZS 350 k is under the price of one family room-night (assumed UZS 400–800 k at a mountain resort) and ≈ 3% of a Tashkent-city monthly wage of UZS 12.3 M ([HBR.uz](https://hbr.uz/en/maqola/average-salary-in-uzbekistan-2026)). To validate with venue interviews.

FX used: 1 USD ≈ 12,100 UZS (derived from [HBR.uz, 10 Dec 2026](https://hbr.uz/en/maqola/average-salary-in-uzbekistan-2026): UZS 7,274,100 ≈ $601).

### Three-year model (UZS; all numbers conservative **ASSUMPTIONS**, to be replaced with pilot data)

| | Year 1 | Year 2 | Year 3 | Assumption behind it |
|---|---|---|---|---|
| Venues listed (end of year) | 60 | 180 | 400 | Y1: 20 in first 3 months, then ~4/month. Tashkent region has 442 registered facilities ([stat.uz](https://stat.uz/img/press-relizlar/development-of-tourism-and-recreation_p85575.pdf)), so Y3 includes Samarkand/Fergana |
| Paying venues (average over year) | 15 | 70 | 170 | 25% → 39% → 43% convert from free to paid after trial |
| MAU (end of year) | 15,000 | 60,000 | 150,000 | Y3 = about 2.5% of SAM |
| Guaranteed bookings per year | 400 | 4,000 | 15,000 | Booking launches Month 10; average booking UZS 1.5 M |
| Revenue: subscriptions | 63 M | 294 M | 714 M | paying venues × UZS 350 k × 12 |
| Revenue: commission | 48 M | 480 M | 1,800 M | bookings × UZS 1.5 M × 8% |
| Revenue: promoted listings | 0 | 48 M | 144 M | Y2: ~10 slots; Y3: ~30 slots × UZS 400 k × 12 |
| Revenue: data reports | 0 | 60 M | 180 M | 0 → 1 → 3 contracts × UZS 60 M |
| **Total revenue** | **111 M** (≈ $9 k) | **882 M** (≈ $73 k) | **2,838 M** (≈ $235 k) | sum |
| Costs: team | 120 M | 560 M | 1,300 M | 3 founders on small stipends → 5 → 8 people |
| Costs: cloud + AI | 30 M | 90 M | 200 M | Cloudflare + free-tier LLMs first; paid LLM calls from Y2 |
| Costs: field ops (QR stands, onboarding) | 50 M | 150 M | 250 M | ~UZS 100 k per stand + part-time field agent |
| Costs: marketing | 40 M | 150 M | 300 M | Telegram ads, community deals |
| Costs: legal, payments, compliance | 20 M | 70 M | 120 M | escrow via a licensed payment provider; integration still to be confirmed |
| **Total costs** | **260 M** | **1,020 M** | **2,170 M** | sum |
| **Profit / loss** | **−149 M** (≈ −$12 k) | **−138 M** (≈ −$11 k) | **+668 M** (≈ +$55 k) | revenue − costs |

- **Funding need (peak cumulative loss):** ≈ UZS 287 M ≈ **$24 k**. Covered by grants, pre-seed or a hackathon/accelerator prize. Break-even during Year 3.
- **Downside case:** commission is 63% of Year-3 revenue. If bookings are half our assumption, Year 3 revenue falls to ≈ UZS 1.9 B and profit to ≈ −UZS 230 M, so we cut hiring. Subscriptions are the stable base.

### KPIs (targets at Month 12)

| KPI | Target |
|---|---|
| Verified reviews per week | 150 (**ASSUMPTION**; ≈ 10 per venue per month on 60 venues) |
| Monthly active travellers | 15,000 |
| Venues listed / paying | 60 / 15 |
| Share of reviews flagged as fake (and blocked) | tracked, goal < 5% reaching public; refund claims upheld < 3% of bookings |
| Photo freshness: venues with visitor photo ≤ 7 days old | 70% |

## 11. Market (Task 2)

**Segment:** Tashkent families taking weekend trips to the Tashkent-region mountains and reservoirs (Bostanliq district: Charvak, Chimgan, Amirsoy, Beldersay, Bogustan area and similar).

| Fact | Number | Source |
|---|---|---|
| Domestic tourist trips in Uzbekistan, 2025 | 137.7 M | [stat.uz, Tourism & Recreation 2025](https://stat.uz/img/press-relizlar/development-of-tourism-and-recreation_p85575.pdf) |
| of which vacation / leisure / recreation | 25.8 M (18.7%) | same |
| Tashkent city permanent population, 1 Apr 2026 | 3,195.9 k | [toshstat.uz](https://toshstat.uz/2026/demografiya/Demagrafiya.pdf) |
| Households, Tashkent city (2025) / Tashkent region (2025) | 912.6 k / 790.0 k | [stat.uz SIAT](https://siat.stat.uz/data/2376/) |
| Avg. household size, Tashkent city (derived: 3,195.9 k ÷ 912.6 k; mixes 2026 pop with 2025 households, so approximate) | ≈ 3.5 | derived from the two rows above |
| Visitors to Bostanliq district tourism sites per year | 10–12 M (of which 350–400 k foreign) | [UzA](https://www.uza.uz/oz/posts/yangi-loyihalar-va-manzillar-turizm-rivojiga-asos-boladi_675918) |
| Bostanliq 2024: 12 M visitors (vs 850 k five years earlier) | 12 M | [president.uz, 6 Dec 2024](https://www.president.uz/en/lists/view/7747) |
| Hokimiyat says Bostanliq visitor numbers are 4× what the area can handle | 4× | [Spot.uz, 5 Aug 2025](https://www.spot.uz/ru/2025/08/05/bostanlik-tourism/) |
| Registered accommodation facilities, Tashkent region (2025) | 442 facilities, 22.9 k beds, 463.8 k persons accommodated | [stat.uz](https://stat.uz/img/press-relizlar/development-of-tourism-and-recreation_p85575.pdf) |
| Tourist firms (tour operators/agents), Tashkent city / Uzbekistan, 2025 | 448 / 869 | same |
| Telegram users in Uzbekistan | 28 M | [Aniq.uz citing AOKA, May 2025](https://aniq.uz/uz/yangiliklar/uzbekistonda-qancha-odam-telegram-dan-foydalanishi-malum-buldi) |
| Uzbekistan population / internet users, Jan 2025 | 36.7 M / 32.7 M (89%) | [DataReportal Digital 2025](https://datareportal.com/reports/digital-2025-uzbekistan) |
| Telegram share of population (derived: 28 ÷ 36.7) | ≈ 76% | derived |
| Average wage Jan–Sep 2026: Uzbekistan / Tashkent city | UZS 7.27 M / UZS 12.3 M per month | [HBR.uz](https://hbr.uz/en/maqola/average-salary-in-uzbekistan-2026) |

Caveats to say out loud: Bostanliq figures count **visits**, not unique people; the sources are official statements, not audited counts.

### TAM / SAM / SOM

| Layer | Definition | Size | How we got it |
|---|---|---|---|
| **TAM** | All domestic leisure trips in Uzbekistan, per year | **25.8 M trips** | stat.uz (above) |
| **SAM** | Tashkent-city family trips to Bostanliq-area sites, per year | **≈ 1.7 M family trips** (≈ UZS 1.7 T ≈ $140 M of spend) | 10 M visits (low end, UzA) × **ASSUMPTION 60% come from Tashkent city** ÷ 3.5 people per family (derived). **ASSUMPTION** UZS 1.0 M average spend per family trip |
| **SOM (Year 3)** | Families using Sayro in a year | **≈ 43 k families (≈ 150 k MAU)** = ≈ 2.5% of SAM, ≈ 4.7% of Tashkent households | **ASSUMPTION**: 150 k MAU ÷ 3.5 per family. Sanity check: well below Telegram's ≈ 76% reach |

### Alternatives and why they fall short
(Generic characteristics of each channel; we did not audit these products.)

| Alternative | What it does | Gap Sayro fills |
|---|---|---|
| Telegram travel groups | Fast, free, people answer questions | Anyone can post; admins and venues plant "reviews"; no structure, no photos by date |
| Instagram | Beautiful photos, influencer posts | Paid or edited content; nothing proves the photo is current |
| Google / Yandex Maps reviews | Large review base | Reviews can be posted without proof of visit; no live status |
| 2GIS | Directory, hours, contacts | Weak on photo freshness and review authenticity |
| Booking.com and similar global OTAs | Booking, ratings | Thin coverage of small mountain guesthouses; no daily conditions; commission-driven ranking |
| Local OTAs / tour operators | Package sales | Sell packages, not independent verification |

### First 20 venues and first users
- **First 20 venues (Month 0–2):** 10 resorts/guesthouses in Bostanliq (Charvak shore, Chimgan, Amirsoy area); 5 restaurants/cafés on the Charvak road; 5 family guesthouses from the new family-guesthouse programme ([UzA: 250 new family guesthouses planned in 2025](https://www.uza.uz/oz/posts/yangi-loyihalar-va-manzillar-turizm-rivojiga-asos-boladi_675918)). Pitch: "free verified badge for 3 months, we set up the QR page". Team visits on weekends, 15-minute onboarding, free until reviews flow. **ASSUMPTION:** 1 in 4 pitched venues says yes, so we pitch about 80.
- **First users (Month 1–3):** 3 Telegram travel communities for Tashkent families (not contacted yet); team and school/university networks, first 300 visits seeded by us on 6 weekends (**ASSUMPTION**); "Verified Explorer" badge and a monthly draw sponsored by a partner venue (**ASSUMPTION**). Each QR at a venue is an acquisition channel: "Scan, confirm your visit, leave a 20-second review".

## 12. "Doesn't Google Maps already do this?"

**"Google tells you how busy it is; Sayro tells you if it's worth it, and every review is from a verified visit."**

- Google's Popular Times shows how busy a place *usually* is, estimated from phone data, and for small resorts around Charvak it is often missing.
- Anyone can post a Google review without ever going.
- Google doesn't tell you the room doesn't match the photos or that the pool is closed today.
- We can still use Google's crowd data as one extra input to our crowd level.

## 13. 2-minute pitch script (≈ 270 words, 120 s)

**[0:00, slide 1]** "Meet Nodira. She's 36, a mother of two. On her last trip she spent three hours in Instagram and Telegram groups, picked a resort at Charvak and drove an hour with the kids. The room didn't match the photos and the pool was closed. Her weekend, and her money, gone. And she had no way to know which reviews were real.

**[0:20, slide 3]** "That's why we built Sayro, from the Uzbek *sayr*, a trip or outing. A web app where every review is from a verified visit, every venue shows today's photos and crowd, and every place has a Trust Score. And our new feature: the **Reality Gap**, an AI that compares a venue's ads with what visitors photographed this week.

**[0:40, slide 7, live demo]** "Watch. Nodira asks: 'Weekend at Charvak, two kids, no crowds, under 1.5 million.' Two places: one has a Reality Gap of 12, one 48, with yesterday's photos. She books with a guarantee: if the place isn't what it promised, she gets a refund. After the visit she scans the QR at the venue, location confirmed, review posted, and the next family sees it instantly.

**[1:15, slide 10]** "Travellers pay nothing. Venues pay about 29 dollars a month for a verified badge, plus 8% on bookings. Never for score or ranking. Our market: about 1.7 million family trips a year to Bostanliq from Tashkent, based on official statistics. We aim for 43,000 families in Year 3.

**[1:40, slide 11]** "Year 3 revenue: 2.8 billion soums, profit break-even in Year 3, and we need about 24 thousand dollars to get there. First 20 venues in Bostanliq, then Samarkand and beyond.

**[1:55]** "Sayro: know before you go."

## 14. Five likely jury questions

1. **"How do you stop a venue from faking verified visits?"**
   3-layer verification: a QR that rotates every 30 seconds on the venue's reception device, GPS plus Play Integrity against fake-GPS apps, and a live in-app photo checked against the venue's reference photos. A fake visitor has to physically be there, and then we still run anomaly checks (bursts, same devices, links to owners). Getting caught means a public badge loss. No system is perfect; the goal is to make fraud cost more than honesty.

2. **"Why would a venue pay if you might show a bad score?"**
   Because guests already read bad reviews, just on unverified channels. The verified badge raises trust and conversion for honest places, and the dashboard turns complaints into a fix list. A venue that refuses the QR is still listed, just without the badge. Early pilots are free so we can show uplift before charging.

3. **"What if the AI is wrong about the Reality Gap?"**
   AI is advisory; money decisions and bans go through human review; we show photos and confidence level, and allow appeals. We start with 5 photo categories and measure the error rate on pilot data.

4. **"Your numbers look big. Where do they come from?"**
   From official sources where they exist (137.7 M domestic trips, 25.8 M leisure, Bostanliq 10–12 M visits) and labelled assumptions elsewhere (60% Tashkent share, 8% commission, UZS 350 k price). We show a downside case too: half the bookings means Year 3 profit goes negative, so we slow hiring.

5. **"Why a web app and not a native app?"**
   A mobile-first web app opens from any link, with no install and no app store, and works on any phone or laptop. Links are easy to share, including in the Telegram travel groups where families already plan trips: about 28 M Uzbek Telegram users ([source](https://aniq.uz/uz/yangiliklar/uzbekistonda-qancha-odam-telegram-dan-foydalanishi-malum-buldi)). One codebase keeps it fast to build and maintain.

Bonus if asked: **"Doesn't Google Maps already do this?"** → section 12.

## 15. 12-slide outline (for the deck)

| # | Slide | Task | Content |
|---|---|---|---|
| 1 | Nodira's ruined weekend | Story | Photo of a mismatched room + closed pool; stat: 25.8 M leisure trips a year |
| 2 | Mission and vision | 1 | One-line mission, vision sentence, logo "Sayro" |
| 3 | Value for 3 sides | 1 | Travellers / venues / tourism bodies table |
| 4 | Market size | 2 | TAM → SAM → SOM funnel with sources |
| 5 | Alternatives and our wedge | 2 | Table: Telegram, Instagram, Maps, 2GIS, OTAs vs Sayro |
| 6 | First 20 venues and first users | 2 | Bostanliq map, 3 Telegram communities, QR at reception |
| 7 | Killer flow (live demo) | 4 | 6 screens in a row + live demo |
| 8 | Reality Gap AI + AI trip assistant | 6 | Ad photo vs this week's photo, gap score, assistant chat |
| 9 | Trust Score and 3-layer verification | 4 / 6 | QR + location + photo, trust firewall |
| 10 | Business model | 3 | 4 revenue streams + prices |
| 11 | 3-year numbers and KPIs | 3 | Table with assumptions + 5 KPIs |
| 12 | Roadmap, risks, ask | 5 | Timeline, top 5 risks with answers, funding ask, closing line |

## 16. Open items (not sourced yet)
- Exact share of Bostanliq visitors who come from Tashkent city (we assume 60%).
- Average family spend per weekend trip (assume UZS 1.0 M) and average booking value (assume UZS 1.5 M).
- Venue willingness to pay (UZS 200–500 k/mo), commission level (8%) and promoted slot price: all assumptions to validate by interviews.
- Number of Telegram users who use travel groups specifically.
- Tashkent region-only visitor total (only Bostanliq district figures found; the Tashkent region plan figure of ≈ 2 M local tourists for 2025 is a target, not a result: [UzA](https://www.uza.uz/oz/posts/yangi-loyihalar-va-manzillar-turizm-rivojiga-asos-boladi_675918)).
- Escrow/payment provider, legal form of the guarantee, and personal-data law compliance: not yet checked with a lawyer or provider.
- Competitor feature claims are general characteristics, not audited.
- Whether the competition rules allow reusing our earlier MedOvoz code: check with the organizers.
