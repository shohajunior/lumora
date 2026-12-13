import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { getClaudeEnv } from '../env.js'
import { ANALYZE_SYSTEM, CLARIFY_SYSTEM } from './prompts.js'
import type { AiProvider } from './provider.js'
import { sanitizeSchemaForClaude } from './schema-sanitize.js'
import { FeedbackAnalysisSchema } from './schema.js'

let client: Anthropic | undefined

function api(): Anthropic {
  client ??= new Anthropic({ apiKey: getClaudeEnv().ANTHROPIC_API_KEY, maxRetries: 1, timeout: 20_000 })
  return client
}

const ANALYSIS_SCHEMA = z.toJSONSchema(FeedbackAnalysisSchema) as Record<string, unknown>

function logUsage(model: string, usage: { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number | null }) {
  console.log(
    JSON.stringify({
      ai: 'usage',
      provider: 'claude',
      model,
      input: usage.input_tokens,
      output: usage.output_tokens,
      cacheRead: usage.cache_read_input_tokens ?? 0,
    }),
  )
}

async function* streamClarify(contents: string): AsyncGenerator<string> {
  const model = getClaudeEnv().ANTHROPIC_MODEL_FAST
  const stream = api().messages.stream({
    model,
    max_tokens: 300,
    system: CLARIFY_SYSTEM,

    output_config: { effort: 'low' },
    messages: [{ role: 'user', content: contents }],
  })
  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') yield event.delta.text
  }
  const final = await stream.finalMessage()
  if (final.stop_reason === 'refusal') throw new Error('claude_refusal')
  logUsage(model, final.usage)
}

async function generateJson(system: string, contents: string, schema: Record<string, unknown>, opts?: { fast?: boolean }): Promise<string> {
  const model = opts?.fast ? getClaudeEnv().ANTHROPIC_MODEL_FAST : getClaudeEnv().ANTHROPIC_MODEL_MAIN
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15_000)
  try {
    const res = await api().beta.messages.create(
      {
        model,
        max_tokens: 2000,
        system,
        output_config: { effort: 'low', format: { type: 'json_schema', schema: sanitizeSchemaForClaude(schema) } },

        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        messages: [{ role: 'user', content: contents }],
      },
      { signal: controller.signal },
    )
    logUsage(res.model, res.usage)
    if (res.stop_reason === 'refusal') throw new Error('claude_refusal')
    const block = res.content.find((b) => b.type === 'text')
    return block && block.type === 'text' ? block.text : ''
  } finally {
    clearTimeout(timer)
  }
}

const analyze = (contents: string) => generateJson(ANALYZE_SYSTEM, contents, ANALYSIS_SCHEMA)

export const claudeProvider: AiProvider = { name: 'claude', streamClarify, generateJson, analyze }
