const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } })

type Job = { id?: string; status?: string; transcript?: unknown; text?: unknown; status_url?: string }

function transcriptOf(job: Job) {
  const value = job.transcript ?? job.text
  return typeof value === 'string' ? value.trim() : ''
}

async function readJob(key: string, url: string) {
  const res = await fetch(url, { headers: { authorization: `Bearer ${key}` } })
  if (!res.ok) return null
  return (await res.json()) as Job
}

/** VoiceLab speech-to-text. The client expects { text }. */
export async function transcribe(key: string | undefined, request: Request) {
  if (!key) return json({ error: 'stt_failed' }, 503)
  let incoming: FormData
  try {
    incoming = await request.formData()
  } catch {
    return json({ error: 'stt_empty' }, 400)
  }
  const audio = incoming.get('audio')
  if (!(audio instanceof Blob) || audio.size < 1) return json({ error: 'stt_empty' }, 400)
  const lang = String(incoming.get('lang') ?? 'auto')
  const language = lang === 'uz' || lang === 'ru' || lang === 'en' ? lang : 'auto'
  const form = new FormData()
  form.append('audio', audio, 'voice.webm')
  form.append('language', language)
  form.append('include_speakers', 'false')
  const res = await fetch('https://api.voicelab.uz/v1/stt', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'idempotency-key': crypto.randomUUID() },
    body: form,
    signal: AbortSignal.timeout(20000),
  })
  if (res.status === 401 || res.status === 402) return json({ error: 'stt_failed' }, 502)
  if (!res.ok && res.status !== 202) return json({ error: 'stt_failed' }, 502)
  const job = (await res.json()) as Job
  const ready = transcriptOf(job)
  if (ready) return json({ text: ready })
  const pollUrl = job.status_url?.startsWith('http')
    ? job.status_url
    : job.id
      ? `https://api.voicelab.uz/v1/stt/transcriptions/${job.id}`
      : ''
  if (!pollUrl) return json({ error: 'stt_failed' }, 502)
  for (let i = 0; i < 12; i++) {
    await new Promise((resolve) => setTimeout(resolve, 800))
    const next = await readJob(key, pollUrl)
    if (!next || next.status === 'failed') return json({ error: 'stt_failed' }, 502)
    const text = transcriptOf(next)
    if (next.status === 'completed' || text) return json({ text })
  }
  return json({ error: 'stt_failed' }, 504)
}
