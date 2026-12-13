import { z } from 'zod'

type Source = Record<string, string | undefined>

const withDefault = (fallback: string) =>
  z.preprocess((v) => (v === '' ? undefined : v), z.string().min(1).default(fallback))

const BaseSchema = z.object({
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  TURNSTILE_SECRET: z.string().min(1),
  IP_SALT_SECRET: z.string().min(1),
  SESSION_SECRET: z.string().min(1),
})

const GeminiSchema = z.object({
  GEMINI_API_KEY: z.string().min(1),
  GEMINI_MODEL_FAST: withDefault('gemini-3.5-flash-lite'),
  GEMINI_MODEL_MAIN: withDefault('gemini-3.5-flash'),
})

const ClaudeSchema = z.object({
  ANTHROPIC_API_KEY: z.string().min(1),
  ANTHROPIC_MODEL_FAST: withDefault('claude-haiku-5-5'),
  ANTHROPIC_MODEL_MAIN: withDefault('claude-sonnet-5-5'),
})

export type BaseEnv = z.infer<typeof BaseSchema>
export type GeminiEnv = z.infer<typeof GeminiSchema>
export type ClaudeEnv = z.infer<typeof ClaudeSchema>

function parse<T>(schema: z.ZodType<T>, source: Source): T {
  const parsed = schema.safeParse(source)
  if (parsed.success) return parsed.data
  const names = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))]
  throw new Error(`Missing or invalid environment variables: ${names.join(', ')}`)
}

export const getBaseEnv = (source: Source = process.env): BaseEnv => parse(BaseSchema, source)
export const getGeminiEnv = (source: Source = process.env): GeminiEnv => parse(GeminiSchema, source)
export const getClaudeEnv = (source: Source = process.env): ClaudeEnv => parse(ClaudeSchema, source)
