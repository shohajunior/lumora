import { randomUUID } from 'node:crypto'

const BASE = process.env.BASE_URL ?? 'https://medovoz.vercel.app'
const failures = []
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`)
  if (!ok) failures.push(name)
}
const post = (path, body, headers = {}) =>
  fetch(BASE + path, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) })

const qr = await fetch(`${BASE}/api/qr/demo-ward-214`)
const qrBody = await qr.json()
check('GET /api/qr/demo-ward-214', qr.status === 200 && qrBody.place?.name === '214-palata')

const missing = await fetch(`${BASE}/api/qr/does-not-exist`)
check('unknown QR → 404', missing.status === 404)

const deviceId = randomUUID()
const sessionBody = {
  qrToken: 'demo-ward-214',
  deviceId,
  lang: 'uz',
  turnstileToken: 'XXXX.DUMMY.TOKEN.XXXX',
}
const sessionRes = await post('/api/session', sessionBody)
const { session } = await sessionRes.json()
check('POST /api/session', sessionRes.status === 200 && typeof session === 'string')
const auth = { 'x-medovoz-session': session }

const noSession = await post('/api/chat', { rating: 2, messages: [{ role: 'patient', content: 'x' }] })
check('chat without session → 401', noSession.status === 401)

const messages = [{ role: 'patient', content: 'Kechasi hamshira chaqiruvga 40 daqiqa kelmadi, taxminan soat 23 da.' }]
const chat = await post('/api/chat', { rating: 2, messages }, auth)
const chatText = await chat.text()
check('POST /api/chat answers (question or <<READY>>)', chat.status === 200 && chatText.length > 0, JSON.stringify(chatText.slice(0, 80)))

const previewRes = await post('/api/feedback/preview', { rating: 2, messages }, auth)
const preview = await previewRes.json()
check('POST /api/feedback/preview', previewRes.status === 200 && preview.analysis?.patient_reply && preview.signature, `source=${preview.analysisSource}`)

const submit = {
  rating: 2,
  messages,
  analysis: preview.analysis,
  analysisSource: preview.analysisSource,
  signature: preview.signature,
  issuedAt: preview.issuedAt,
}

const noOath = await post('/api/feedback', { ...submit, oathAccepted: false }, auth)
check('submit without oath → 400', noOath.status === 400)

const tampered = await post('/api/feedback', { ...submit, analysis: { ...preview.analysis, credibility: 100 }, oathAccepted: true }, auth)
const tamperedBody = await tampered.json()
check('tampered analysis → 400 analysis_tampered', tampered.status === 400 && tamperedBody.error?.code === 'analysis_tampered')

const wrongRating = await post('/api/feedback', { ...submit, rating: 5, oathAccepted: true }, auth)
check('changed rating → 400 analysis_tampered', wrongRating.status === 400 && (await wrongRating.json()).error?.code === 'analysis_tampered')

const forgedHistory = await post('/api/feedback', { ...submit, messages: [...messages, { role: 'patient', content: 'extra' }], oathAccepted: true }, auth)
check('changed conversation → 400 analysis_tampered', forgedHistory.status === 400 && (await forgedHistory.json()).error?.code === 'analysis_tampered')

const ok = await post('/api/feedback', { ...submit, oathAccepted: true }, auth)
const okBody = await ok.json()
check('POST /api/feedback → 201', ok.status === 201 && okBody.id && okBody.patientReply)
if (okBody.patientReply) console.log(`      patient reply: ${okBody.patientReply}`)

const replay = await post('/api/feedback', { ...submit, oathAccepted: true }, auth)
check('replaying the same analysis → 400 signature_used', replay.status === 400 && (await replay.json()).error?.code === 'signature_used')

const get = (path) => fetch(BASE + path, { headers: auth })
const mineRes = await get('/api/my-feedback')
const mineList = (await mineRes.json()).items ?? []
check('GET /api/my-feedback lists the new review as editable', mineRes.status === 200 && mineList.some((i) => i.id === okBody.id && i.editable))

const [pa, pb] = await Promise.all([1, 2].map(async () => (await post('/api/feedback/preview', { rating: 2, messages }, auth)).json()))
const replaceWith = (p) =>
  post('/api/feedback', { rating: 2, messages, analysis: p.analysis, analysisSource: p.analysisSource, signature: p.signature, issuedAt: p.issuedAt, oathAccepted: true, replacesId: okBody.id }, auth)
const settled = await Promise.all([replaceWith(pa), replaceWith(pb)])
const bodies = await Promise.all(settled.map((r) => r.json()))
const winners = settled.map((r, i) => ({ status: r.status, body: bodies[i] })).filter((x) => x.status === 201)
const replaceBody = winners[0]?.body ?? {}
check('two parallel replacements of one review → exactly one 201', winners.length === 1 && replaceBody.id, `statuses=${settled.map((r) => r.status).join(',')}`)

const afterReplace = (await (await get('/api/my-feedback')).json()).items ?? []
check('the replaced review is gone, the new one is listed', !afterReplace.some((i) => i.id === okBody.id) && afterReplace.some((i) => i.id === replaceBody.id))

const del1 = await fetch(BASE + `/api/my-feedback?id=${replaceBody.id}`, { method: 'DELETE', headers: auth })
check('DELETE /api/my-feedback → 204', del1.status === 204)
const del2 = await fetch(BASE + `/api/my-feedback?id=${replaceBody.id}`, { method: 'DELETE', headers: auth })
check('deleting again → 404', del2.status === 404)

const again = await post('/api/session', sessionBody)
const againBody = await again.json()
check('a device over its quota still gets a session, marked limited', again.status === 200 && againBody.limited?.retryAfterSeconds > 0)

const created = [okBody.id, replaceBody.id].filter(Boolean)
if (created.length && process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
  const del = await fetch(`${process.env.SUPABASE_URL}/rest/v1/feedback?id=in.(${created.join(',')})`, {
    method: 'DELETE',
    headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}` },
  })
  console.log(`      cleanup: deleted ${created.length} test feedback rows (${del.status})`)
}

const pubRes = await fetch(BASE + '/api/public/hospitals')
const pubList = await pubRes.json()
check('GET /api/public/hospitals lists the demo hospital', pubRes.status === 200 && pubList.some((h) => h.slug === 'shifo-klinikasi'))

const pageRes = await fetch(BASE + '/api/public/hospital/shifo-klinikasi?lang=ru')
const pageText = await pageRes.text()
const page = JSON.parse(pageText)
check('hospital page: rating, summary and at most 20 reviews', pageRes.status === 200 && page.rating > 0 && page.summary?.overall && page.reviews.length > 0 && page.reviews.length <= 20, `rating=${page.rating} count=${page.count}`)
check('hospital page leaks no private fields', !/transcript|ip_hash|device_id_hash|"id"/.test(pageText))
check('unknown hospital → 404', (await fetch(BASE + '/api/public/hospital/nope')).status === 404)

const leadBase = { hospitalName: 'Smoke test hospital', contactName: 'Smoke', turnstileToken: 'XXXX.DUMMY.TOKEN.XXXX' }
const noContact = await post('/api/leads', leadBase)
check('lead without phone and email → 400 contact_required', noContact.status === 400 && (await noContact.json()).error?.code === 'contact_required')
const lead = await post('/api/leads', { ...leadBase, email: 'smoke@example.com' })
check('valid lead → 201', lead.status === 201)
if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
  await fetch(`${process.env.SUPABASE_URL}/rest/v1/leads?hospital_name=eq.Smoke%20test%20hospital`, {
    method: 'DELETE',
    headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}` },
  })
}

if (failures.length) {
  console.error(`\n${failures.length} check(s) failed: ${failures.join('; ')}`)
  process.exit(1)
}
console.log('\nAll checks passed.')
