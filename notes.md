# Notes

Log only. Not the product spec. Spec is PRODUCT.md. Extra ideas go in ROADMAP.md under Mid thinking.

## 13 Dec 2026

- Threw away the custom Sayro UI. It did not match MedOvoz. Judges would have seen a different product than the one the team already designed.
- Copied https://github.com/shohajunior/medicine-project into this repo. Left out `.env` and `.env.development`. Do not add those files.
- Brand on the screens is Sayro. Layout, colours, Manrope, cards, QR plate, and admin shell are unchanged.
- Landing hero, find, and the places list copy is now the resort story in EN / UZ / RU. The review chat still talks like a hospital. That is on purpose for today so the flow does not break.
- Laptop mock in the hero uses Charvak Lakeview fixture data.
- `/hospitals` and `/h/:slug` fall back to six demo places if the API is down. Same HospitalCard. Not real businesses.
- Cloudflare move is written in ROADMAP mid thinking. Not done this pass.
- The places list was showing Shifo Clinic because vite proxied `/api` to the live MedOvoz catalog. Vite now proxies `/api` to the local worker on port 8787.
- Live site and API: https://sayro.xusnitdinov.workers.dev . Pages: https://sayro.pages.dev (its `/api` proxies to the worker). Database `sayro-venues`, EEUR, id 54ad9265-dab9-4e9d-932f-69b0d58bf571. The old `sayro` database was left alone. Routes: `/api/health`, `/api/venues`, `/api/venues/:slug`, `/status`, `/reviews`, `/book`, `/api/bookings/:id`, `/api/assistant`, plus the old `/api/public/hospitals` paths the screens already call. Photos are local files. Trust and Reality Gap are demo numbers. Bookings do not charge. The assistant searches D1. It is not Gemini. Charvak weather on deploy was Clear, about -1°C, from Open-Meteo.
- Entrance spinner stays up until the page chunk has painted. The header and footer were showing early because the spinner closed on the shell, before Landing loaded.
- Logo is the bee mark. Colours are the logo's own: navy `#051F44`, yellow `#FDCC0D`, white, and black for the device frames. Green is gone. Laptop and phone mocks are not selectable. Contact address is sayro.uzb@gmail.com. Google sign-in is not wired. There is no client id in the repo. `/login` no longer crashes on the missing Supabase URL.
- Public nav is sticky at the top of the viewport. Hero is centered, with the laptop and phone in one stage instead of overlapping off the edge. Language shows the flag of the selected language. Sections fade up on scroll. Protection and the story grid are four items. Footer is four columns.
- The fade-up was missing every section, because the watcher ran before the landing chunk existed. It now watches the page as it arrives. A place strip scrolls under the hero, and Shoreline shows the listing against this week. Pushed on `feat/sayro`.
- Hero sits in one viewport. The laptop is wide, the phone is on its right, and the bottoms are cut by the fold the way Attio crops its product window. Vertical jump animations are gone. Motion is a fade.
- The bee mark has no white box. The word Sayro next to it is type, not part of the image.
- Hero stage is plain white, same as the page. Headline is Inter Display at weight 560 with a tighter line, the face Attio uses. How it works shows the reception, GPS, and verified-review lines. The live QR plate stays in its own section. The laptop is no longer cropped at the fold.
- Sign-in is a white page, black type, yellow button. Same shape as a normal product login: one Google button, then staff email. DMED is gone. Sessions live in D1 (`accounts`, `sessions`). Needs Wrangler secrets `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `AUTH_SECRET`. No secret is in the repo.
