export type ProviderName = 'claude' | 'gemini'

export interface AiProvider {
  name: ProviderName

  streamClarify(contents: string): AsyncIterable<string>

  generateJson(system: string, contents: string, schema: Record<string, unknown>, opts?: { fast?: boolean }): Promise<string>

  analyze(contents: string): Promise<string>
}

type Source = Record<string, string | undefined>

export function pickProviderName(source: Source = process.env): ProviderName {
  const explicit = source.AI_PROVIDER?.trim()
  if (explicit) {
    if (explicit === 'claude' || explicit === 'gemini') return explicit
    throw new Error(`AI_PROVIDER must be "claude" or "gemini", got "${explicit}"`)
  }
  return source.ANTHROPIC_API_KEY ? 'claude' : 'gemini'
}
