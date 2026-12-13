# Sayro: Team

**Sayro**: from the Uzbek *sayr* (a trip or outing). Tagline: *Know before you go.*
**Form:** web app (responsive, mobile-first website).
4 people. Lumora × Samsung IT Case Competition, Tashkent, 13 Dec 2026. Pitch 2 min + 1 min jury Q&A.

Read first: [PRODUCT.md](PRODUCT.md) (the plan), [ROADMAP.md](ROADMAP.md) (today's timeline, block by block).

---

| Person | Role |
|---|---|
| **Otabek** | Team lead; logo, final pptx design, speaker, final calls |
| **Muhammadali** | Pitch deck content, charts, draft pptx, backup demo script (Claude Code) |
| **Shohjahon** | Support dev: seed data, i18n, rebranding, pricing, weather chip, polish (OpenCode) |
| **Azizbek Xusnitdinov** | Tech lead: backend, Supabase, verification, AI assistant, deploy, testing |

## 1. Otabek: team lead & speaker

- **Role:** leads the team, makes the **Sayro logo**, does the **final pptx design**, delivers the speech/pitch, makes the final calls.
- **Today:**
  - Design the Sayro logo and set the visual style (colours, type).
  - Review built screens on mobile and desktop and send a fix list to the devs.
  - Take Muhammadali's draft pptx and turn it into the final designed deck.
  - Learn the pitch script (PRODUCT.md §13) and the 5 jury Q&As (§14).
  - Approve the deck and the demo before submission.
- **Deliverables:** logo, final designed pptx, pitch delivery.
- **Deadlines:** logo/style direction by 12:15; receives draft deck at 14:30; final deck design by 15:30; rehearsals 15:30 and 16:10.
- **Handoffs:** logo/style → Azizbek and Shohjahon; gets draft pptx from Muhammadali; final approval → everyone.

## 2. Muhammadali: deck content (Claude Code)

- **Role:** pitch deck **content**, **charts**, **draft pptx** and **backup demo script**, all handed to Otabek.
- **Today:**
  - Write the content for the 12-slide deck following PRODUCT.md §15 (each slide maps to a task).
  - Build charts (market funnel, 3-year numbers) and use real prototype screenshots; screens, not text walls.
  - Keep numbers and sources exactly as in PRODUCT.md, with **ASSUMPTION** labels; use real Tashkent-region destinations (Charvak, Chimgan, Amirsoy, Bostanliq).
  - Write the backup demo script (PRODUCT.md §8 demo script) in case the live demo fails.
  - Work on branch `deck`; time the rehearsals and apply notes.
- **Deliverables:** draft pptx with content and charts, backup demo script.
- **Deadlines:** **content done by 14:30** and handed to Otabek; **final deck by 15:30** (with Otabek's design).
- **Handoffs:** gets screenshots from Azizbek and Shohjahon; draft pptx + backup script → Otabek.

## 3. Shohjahon: support dev (OpenCode)

- **Role:** small tasks that unblock the build, plus polish.
- **Today:**
  - Seed data for **6** real Tashkent-region venues (Charvak, Chimgan, Amirsoy, Bostanliq), **labelled as demo data**.
  - **English + Uzbek** i18n and rebranding text: MedOvoz → Sayro; hospital / ward / doctor → resort / zone / venue; QR poster → "Charvak Lakeview reception".
  - Pricing section: free for travellers, venue badge ~350k UZS/month, 8% on guaranteed bookings, labelled promoted listings.
  - **Open-Meteo weather chip** on the venue page.
  - Polish and small bug fixes.
- **Deliverables:** seed data, EN/UZ i18n, rebranded text, pricing section, weather chip, polish.
- **Deadlines:** **all done by 14:30**; polish and small bugs until the 15:00 freeze.
- **Handoffs:** seed data → Azizbek (backend); screenshots → Muhammadali.

## 4. Azizbek Xusnitdinov: tech lead

- **Role:** owns the hard parts: backend, Supabase schema, verification logic, AI assistant tool calling, deploy, testing.
- **Today:**
  - Supabase schema for venues, check-ins, reviews, bookings.
  - Home/search, compare and venue pages of the web app, wired to data; responsive, mobile-first.
  - 3-layer verification: rotating QR (from MedOvoz) + GPS check (+ Play Integrity where available) + live in-app camera photo.
  - Booking with guarantee (demo mode) and venue dashboard.
  - AI trip assistant with tools `search_venues`, `get_venue_status`, `get_reviews`, `book_venue`; Gemini main, fallback Z.ai glm-4.5-flash.
  - Reality Gap display; end-to-end testing; deploy; 60-second backup video of the flow.
- **Deliverables:** working 6-step killer flow on a deployed URL, backup video.
- **Deadlines:** baseline deploy by 12:15; core screens by 13:15; verification + booking by 14:00; assistant by 14:30; **demo working and frozen at 15:00**.
- **Handoffs:** deployed URL + screenshots → Muhammadali and Otabek; bug list ↔ Shohjahon.

---

## How we work today

- **One owner per task.** If it isn't yours, don't change it; ask the owner in the Telegram group.
- **Communication:** everything in the **Telegram group**. Post blockers there right away, don't wait.
- **Git:** work on **feature branches** (e.g. `feat/search`, `rebrand`, `deck`), merge into `main` only **via pull request**. No direct pushes to `main`, no force-pushes.
- **Testing rule:** before every push:
  1. Run the app locally and click through your changes on **mobile and desktop**.
  2. Run `npm run build` and lint, with **zero errors**.
  3. Push only when it works.
  - **Deck files** must be opened and checked before pushing.
  - **Never commit `.env` or keys.**
- **Feature freeze at 15:00.** After that, only demo-breaking bug fixes, approved by Azizbek and Otabek.
- **Numbers:** only use figures from PRODUCT.md, with their sources and ASSUMPTION labels.
- **Demo data** is always labelled as demo data.
