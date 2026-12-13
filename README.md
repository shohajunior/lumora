# Sayro

Know before you go. Verified visits, today's photos and a Trust Score for places around Charvak, Chimgan and Bostanliq.

Live: <https://sayro.xusnitdinov.workers.dev>

## Run

```
npm install
npm run dev        # web app, http://localhost:5173
npm run api        # worker API with D1, port 8787
```

Checks before a push: `npm run build`, `npm run lint`, `npx vitest run`.

## Layout

```
src/         React app (EN / UZ / RU)
worker/      Cloudflare Worker API and Google sign-in
migrations/  D1 schema
shared/      demo places
deck/        pitch deck
```

Product: [PRODUCT.md](PRODUCT.md). Plan: [ROADMAP.md](ROADMAP.md). Team: [TEAM.md](TEAM.md).
