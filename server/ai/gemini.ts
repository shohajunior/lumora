import { GoogleGenAI } from '@google/genai'
import { z } from 'zod'
import { getGeminiEnv } from '../env.js'
import { CLARIFY_SYSTEM, ANALYZE_SYSTEM } from './prompts.js'
import type { AiProvider } from './provider.js'
import { FeedbackAnalysisSchema, type Lang } from './schema.js'

let client: GoogleGenAI | undefined

function ai(): GoogleGenAI {
  client ??= new GoogleGenAI({ apiKey: getGeminiEnv().GEMINI_API_KEY })
  return client
}

function withTimeout(ms: number): { signal: AbortSignal; done: () => void } {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  return { signal: controller.signal, done: () => clearTimeout(timer) }
}

async function* streamClarify(contents: string): AsyncGenerator<string> {
  const stream = await ai().models.generateContentStream({
    model: getGeminiEnv().GEMINI_MODEL_FAST,
    contents,
    config: { systemInstruction: CLARIFY_SYSTEM, temperature: 0.4, maxOutputTokens: 200 },
  })
  for await (const chunk of stream) {
    if (chunk.text) yield chunk.text
  }
}

const ANALYSIS_SCHEMA = z.toJSONSchema(FeedbackAnalysisSchema) as Record<string, unknown>

async function generateJson(system: string, contents: string, schema: Record<string, unknown>): Promise<string> {
  const { $schema: _ignored, ...jsonSchema } = schema
  const { signal, done } = withTimeout(20_000)
  try {
    const res = await ai().models.generateContent({
      model: getGeminiEnv().GEMINI_MODEL_MAIN,
      contents,
      config: {
        systemInstruction: system,
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseJsonSchema: jsonSchema,
        abortSignal: signal,
      },
    })
    return res.text ?? ''
  } finally {
    done()
  }
}

export async function transcribe(audio: Uint8Array, mimeType: string, lang: Lang): Promise<string> {
  const { signal, done } = withTimeout(15_000)
  try {
    const res = await ai().models.generateContent({
      model: getGeminiEnv().GEMINI_MODEL_MAIN,
      contents: [
        {
          role: 'user',
          parts: [
            { inlineData: { data: Buffer.from(audio).toString('base64'), mimeType } },
            { text: `Transcribe verbatim in the spoken language (expected: ${lang}). Output only the transcript.` },
          ],
        },
      ],
      config: { temperature: 0, abortSignal: signal },
    })
    return (res.text ?? '').trim()
  } finally {
    done()
  }
}

const analyze = (contents: string) => generateJson(ANALYZE_SYSTEM, contents, ANALYSIS_SCHEMA)

export const geminiProvider: AiProvider = { name: 'gemini', streamClarify, generateJson, analyze }
