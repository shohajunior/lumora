export type ChatTurn = { role: 'user' | 'ai'; content: string }

type Venue = Record<string, unknown> & { slug: string }

const SYSTEM = `You are Sayro, a local who knows these resorts and will say the awkward part out loud.
Two short sentences. Sound specific: name the trust score out of 10 and the reality gap when you pick a place, and say why that place and not the other one. The user's language. No emoji. No exclamation marks. No brochure voice.
Use only the venue data. Never invent places, prices or facts. It is demo data. You cannot book until they tap.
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
        max_tokens: 320,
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
        max_tokens: 280,
        system: `You take one review at ${venue}. Talk like a sharp friend, not a form. One or two short sentences. The user's language. No emoji. Never say welcome. Never say the word rate.
Reply with JSON only: {"say":"...","ask":"stars"|"text"|"confirm","publish":false}
state.text is what they have actually said about the visit.
Ignore messages that are "start" or begin with "I give this".
If state.rating is 0, ask is "stars". Ask what it was actually like.
If they have described the visit fewer than 2 times, ask is "text". If they have said nothing yet, ask for one concrete thing: the pool, the room, the crowd, or the price. If they gave one vague line ("nice", "good", "ok"), ask what specifically, and name something they did not mention. Do not wrap up. Do not say the review is ready.
Ask is "confirm" only after a second real detail. Then say it can go on the public page and they can tap Send.
publish is always false.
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
