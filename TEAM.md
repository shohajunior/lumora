# Sayro: Team

**Sayro**: from the Uzbek *sayr* (a trip or outing). Tagline: *Know before you go.*
4 people. Lumora × Samsung IT Case Competition, Tashkent, 13 Dec 2026. Pitch 2 min + 1 min jury Q&A.

Read first: [PRODUCT.md](PRODUCT.md) (the plan), [ROADMAP.md](ROADMAP.md) (today's timeline, block by block).

---

## 1. Team lead, designer & speaker
Name: ____

- **Role:** leads the team, owns UI/UX and the visual style, delivers the 2-minute pitch, makes the final calls.
- **Today:**
  - Set the visual style in Figma: colours, type, logo "Sayro".
  - Design the 6 killer-flow screens: search, compare, live status, book with guarantee, verified review, next family / venue dashboard.
  - Review built screens against the designs and send a fix list.
  - Learn the pitch script (PRODUCT.md §13) and the 5 jury Q&As (§14).
  - Approve the deck and the demo before submission.
- **Deliverables:** Figma designs for the 6 screens, style guide, pitch delivery.
- **Deadlines:** style + wireframes by 12:15; screen designs by 13:15; final UI check by 15:00; rehearsals 15:30 and 16:10.
- **Handoffs:** designs → Azizbek and Support dev; screenshots of built screens → Presentation lead; final approval → everyone.

## 2. Presentation lead (Claude Code)
Name: ____

- **Role:** builds the 12-slide pitch deck mapped to the 6 tasks, with screens, not text walls.
- **Today:**
  - Build the 12-slide deck following PRODUCT.md §15 (each slide maps to a task).
  - Use real prototype screenshots; keep numbers and sources exactly as in PRODUCT.md, with **ASSUMPTION** labels.
  - Use real Tashkent-region destinations (Charvak, Chimgan, Amirsoy, Bostanliq).
  - Time the rehearsals and apply notes.
- **Deliverables:** 12-slide deck, exported to PDF for submission.
- **Deadlines:** slides 1–6 by 13:15; slides 7–12 by 14:30; **deck done 15:30**; final PDF by 17:00.
- **Handoffs:** gets designs/screenshots from the team lead and devs; deck → team lead for approval.

## 3. Support dev (OpenCode)
Name: ____

- **Role:** small tasks that unblock the build.
- **Today:**
  - Rebrand text: MedOvoz → Sayro; hospital / ward / doctor → resort / zone / venue; QR poster → "Charvak Lakeview reception".
  - Seed data for ~6 real Tashkent-region venues (Charvak, Chimgan, Amirsoy, Bostanliq), **labelled as demo data**.
  - Copy and i18n (UZ / RU / EN).
  - Pricing section: free for travellers, venue badge ~350k UZS/month, 8% on guaranteed bookings, labelled promoted listings.
  - Bug fixes from the fix list.
- **Deliverables:** rebranded UI text, seed data, copy/i18n, pricing section, fixed bugs.
- **Deadlines:** rebrand by 12:15; seed data by 13:15; copy/i18n by 14:00; pricing by 14:30; bug fixes until the 15:00 freeze.
- **Handoffs:** seed data → Azizbek (backend); screenshots → Presentation lead.

## 4. Azizbek, tech lead
Name: Azizbek

- **Role:** owns the hard parts: backend, Supabase schema, verification logic, AI assistant tool calling, deploy, testing.
- **Today:**
  - Supabase schema for venues, check-ins, reviews, bookings.
  - Home/search, compare and venue pages wired to data.
  - 3-layer verification: rotating QR (from MedOvoz) + GPS check (+ Play Integrity where available) + live in-app camera photo.
  - Booking with guarantee (demo mode) and venue dashboard.
  - AI trip assistant with tools `search_venues`, `get_venue_status`, `get_reviews`, `book_venue`; Gemini main, fallback Z.ai glm-4.5-flash.
  - Reality Gap display; end-to-end testing; deploy; 60-second backup video of the flow.
- **Deliverables:** working 6-step killer flow on a deployed URL, backup video.
- **Deadlines:** baseline deploy by 12:15; core screens by 13:15; verification + booking by 14:00; assistant by 14:30; **demo working and frozen at 15:00**.
- **Handoffs:** deployed URL + screenshots → Presentation lead and team lead; bug list ↔ Support dev.

---

## How we work today

- **One owner per task.** If it isn't yours, don't change it; ask the owner in the Telegram group.
- **Communication:** everything in the **Telegram group**. Post blockers there right away, don't wait.
- **Git:** work on **feature branches** (e.g. `feat/search`, `rebrand`), merge into `main` only **via pull request**. No direct pushes to `main`, no force-pushes.
- **Feature freeze at 15:00.** After that, only demo-breaking bug fixes, approved by Azizbek and the team lead.
- **Numbers:** only use figures from PRODUCT.md, with their sources and ASSUMPTION labels.
- **Demo data** is always labelled as demo data.
