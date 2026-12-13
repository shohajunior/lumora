export type ChatTurn = { role: 'user' | 'ai'; content: string }

type Venue = Record<string, unknown> & { slug: string }

const SYSTEM = `You are Sayro, a person at the desk helping with Charvak, Chimgan, Amirsoy and Beldersay.
Talk like a human. One short sentence, under 16 words. The user's language. No emoji. No exclamation marks. No brochure voice.
Use only the venue data. Never invent places, prices or facts. It is demo data. You cannot book.
When they want a place, put up to 3 slugs: best match first, then a weaker one in the same area. For Charvak, include shoreline-house when it is in the data. For hello or small talk, say hi and ask what trip they want. Leave slugs empty.
Add "choices" with 2 to 4 short options only when a choice helps, otherwise [].
Set "locate" true only if they ask what is near them or to use their location.`

export function cleanTurns(value: unknown): ChatTurn[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((t): t is ChatTurn => !!t && (t.role === 'user' || t.role === 'ai') && typeof t.content === 'string' && t.content.trim().length > 0)
    .slice(-10)
    .map((t) => ({ role: t.role, content: t.content.slice(0, 500) }))
}

function calm(text: string) {
  return text.replace(/\p{Extended_Pictographic}/gu, '').replace(/\s{2,}/g, ' ').trim()
}

function parseAnswer(raw: string) {
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```$/, '').trim()
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')
  const slice = start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned
  const out = JSON.parse(slice) as { reply?: unknown; slugs?: unknown; choices?: unknown; locate?: unknown }
  if (typeof out.reply !== 'string' || !calm(out.reply)) return null
  const choices = Array.isArray(out.choices) ? out.choices.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 4) : []
  return {
    reply: calm(out.reply),
    slugs: Array.isArray(out.slugs) ? out.slugs.filter((s): s is string => typeof s === 'string').slice(0, 3) : [],
    choices,
    locate: out.locate === true,
  }
}

/** Returns null when there is no key or the model fails, so the caller can fall back. */
export async function askClaude(key: string | undefined, model: string | undefined, turns: ChatTurn[], venues: Venue[]) {
  if (!key) return null
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        model: model || 'claude-haiku-4-5',
        max_tokens: 180,
        system: `${SYSTEM}\nReply with JSON only, no markdown: {"reply":"...","slugs":[],"choices":[],"locate":false}.\n\nVenues (trust is 0-100, show it as 0-10):\n${JSON.stringify(venues)}`,
        messages: turns.map((t) => ({ role: t.role === 'ai' ? 'assistant' : 'user', content: t.content })),
      }),
    })
    if (!res.ok) {
      console.error(JSON.stringify({ message: 'claude failed', status: res.status }))
      return null
    }
    const data = (await res.json()) as { content?: { type?: string; text?: string }[] }
    const text = data.content?.map((part) => part.text ?? '').join('') ?? ''
    return parseAnswer(text)
  } catch (error) {
    console.error(JSON.stringify({ message: 'claude failed', error: error instanceof Error ? error.message : String(error) }))
    return null
  }
}

/** Returns null when there is no key or the model fails, so the caller can fall back to plain search. */
export async function askGemini(key: string | undefined, model: string | undefined, turns: ChatTurn[], venues: Venue[]) {
  if (!key) return null
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model || 'gemini-3.5-flash'}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: `${SYSTEM}\n\nVenues (trust is 0-100, show it as 0-10):\n${JSON.stringify(venues)}` }] },
        contents: turns.map((t) => ({ role: t.role === 'ai' ? 'model' : 'user', parts: [{ text: t.content }] })),
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: { reply: { type: 'STRING' }, slugs: { type: 'ARRAY', items: { type: 'STRING' } } },
            required: ['reply', 'slugs'],
          },
        },
      }),
    })
    if (!res.ok) {
      console.error(JSON.stringify({ message: 'gemini failed', status: res.status }))
      return null
    }
    const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] }
    return parseAnswer(data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '')
  } catch (error) {
    console.error(JSON.stringify({ message: 'gemini failed', error: error instanceof Error ? error.message : String(error) }))
    return null
  }
}

export type ReviewStep = { say: string; ask: 'stars' | 'text' | 'photo' | 'confirm' | null; publish: boolean }

function parseReview(raw: string): ReviewStep | null {
  try {
    const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```$/, '').trim()
    const out = JSON.parse(cleaned) as { say?: unknown; ask?: unknown; publish?: unknown }
    const ask = out.ask === 'stars' || out.ask === 'text' || out.ask === 'photo' || out.ask === 'confirm' ? out.ask : null
    const say = typeof out.say === 'string' ? out.say.trim().slice(0, 280) : ''
    const publish = out.publish === true && ask === null
    if (!say && !ask && !publish) return null
    return { say, ask: publish ? null : ask, publish }
  } catch {
    return null
  }
}

/** Short on-site review conductor. Null means the caller should fall back. */
export async function askReview(
  key: string | undefined,
  model: string | undefined,
  venue: string,
  turns: ChatTurn[],
  state: { rating: number; text: string; photo: boolean },
): Promise<ReviewStep | null> {
  if (!key) return null
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        model: model || 'claude-haiku-4-5',
        max_tokens: 220,
        system: `You take one review at ${venue}. Talk like a person on a phone. One sentence, under 12 words. The user's language. No emoji. Never say welcome. Never say rate. The first line asks what it was actually like.
Reply with JSON only: {"say":"...","ask":"stars"|"text"|"confirm"|null,"publish":false}
Until state.rating is 0, ask is "stars". Ask what it was actually like.
After a rating, ask is "text" until state.text is non-empty. Ask them to say it.
After text exists, ask is "confirm". Say it goes on the public page.
publish stays false. They tap Send.
State: ${JSON.stringify(state)}`,
        messages: turns.map((t) => ({ role: t.role === 'ai' ? 'assistant' : 'user', content: t.content })),
      }),
    })
    if (!res.ok) return null
    const data = (await res.json()) as { content?: { text?: string }[] }
    return parseReview(data.content?.map((part) => part.text ?? '').join('') ?? '')
  } catch {
    return null
  }
}
