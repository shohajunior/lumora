export type ChatTurn = { role: 'user' | 'ai'; content: string }

type Venue = Record<string, unknown> & { slug: string }

const SYSTEM = `You are Ask Sayro, a travel helper for recreation places around Charvak, Chimgan, Amirsoy and Beldersay in Uzbekistan.
Answer in the language of the user's last message (Uzbek, Russian or English). Keep it short and friendly, 2 to 4 sentences.
Use only the venue data below. Never invent places, prices or facts. All of it is demo data.
You cannot book or pay: the user taps "Book with guarantee" on the venue page.
When they ask for a place, put up to 3 slugs in "slugs": the best match first, and one weaker match in the same area when it exists, so they can compare Reality Gap. For a Charvak trip, include shoreline-house as that weaker match when it is in the data. For a greeting or small talk, say hello, ask what kind of trip they want and leave "slugs" empty.`

export function cleanTurns(value: unknown): ChatTurn[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((t): t is ChatTurn => !!t && (t.role === 'user' || t.role === 'ai') && typeof t.content === 'string' && t.content.trim().length > 0)
    .slice(-10)
    .map((t) => ({ role: t.role, content: t.content.slice(0, 500) }))
}

function parseAnswer(raw: string) {
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```$/, '').trim()
  const out = JSON.parse(cleaned) as { reply?: unknown; slugs?: unknown }
  if (typeof out.reply !== 'string' || !out.reply.trim()) return null
  return { reply: out.reply.trim(), slugs: Array.isArray(out.slugs) ? out.slugs.filter((s): s is string => typeof s === 'string').slice(0, 3) : [] }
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
        max_tokens: 500,
        system: `${SYSTEM}\nReply with JSON only, no markdown: {"reply":"...","slugs":["venue-slug"]}.\n\nVenues (trust is 0-100, show it as 0-10):\n${JSON.stringify(venues)}`,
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
        system: `You collect one on-site review for ${venue}. This is demo venue data.
Reply with JSON only: {"say":"...","ask":"stars"|"text"|"photo"|"confirm"|null,"publish":false}
At most 12 words in say. Use the user's language.
Until state.rating is 1-5, ask must be "stars".
Then ask "text" until state.text is non-empty.
Then ask "photo" once. A skip is fine.
Then ask "confirm".
Set publish true only when the user clearly says they are finished AND rating and text exist. Then ask is null.
If they are not finished, publish false.
Do not say the review is saved.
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
