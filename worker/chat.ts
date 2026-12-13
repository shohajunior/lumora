export type ChatTurn = { role: 'user' | 'ai'; content: string }

type Venue = Record<string, unknown> & { slug: string }

const SYSTEM = `You are Ask Sayro, a travel helper for recreation places around Charvak, Chimgan, Amirsoy and Beldersay in Uzbekistan.
Answer in the language of the user's last message (Uzbek, Russian or English). Keep it short and friendly, 2 to 4 sentences.
Use only the venue data below. Never invent places, prices or facts. All of it is demo data.
You cannot book or pay: the user taps "Book with guarantee" on the venue page.
Put the slugs of the places you suggest (at most 3) in "slugs". For a greeting or small talk, say hello, ask what kind of trip they want and leave "slugs" empty.`

export function cleanTurns(value: unknown): ChatTurn[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((t): t is ChatTurn => !!t && (t.role === 'user' || t.role === 'ai') && typeof t.content === 'string' && t.content.trim().length > 0)
    .slice(-10)
    .map((t) => ({ role: t.role, content: t.content.slice(0, 500) }))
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
    const out = JSON.parse(data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '') as { reply?: unknown; slugs?: unknown }
    if (typeof out.reply !== 'string' || !out.reply.trim()) return null
    return { reply: out.reply.trim(), slugs: Array.isArray(out.slugs) ? out.slugs.filter((s): s is string => typeof s === 'string').slice(0, 3) : [] }
  } catch (error) {
    console.error(JSON.stringify({ message: 'gemini failed', error: error instanceof Error ? error.message : String(error) }))
    return null
  }
}
