import { handle, json } from '../server/http.js'

export const GET = handle(async () => json({ ok: true }))
