import { describe, expect, test } from 'vitest'
import { claudeProvider } from './claude'
import { geminiProvider } from './gemini'
import { buildAnalyzeContents, buildClarifyContents } from './prompts'
import { parseAnalysis } from './schema'

const input = {
  place: 'Kardiologiya · 214-palata',
  rating: 2,
  uiLang: 'uz',
  messages: [{ role: 'patient' as const, content: 'Kechasi hamshira chaqiruvga 40 daqiqa kelmadi, taxminan soat 23 da, bemor xonasida.' }],
}

describe.skipIf(!process.env.LIVE_AI)('live providers', () => {
  for (const provider of [claudeProvider, geminiProvider]) {
    test(`${provider.name}: analyze returns a schema-valid analysis`, { timeout: 60_000 }, async () => {
      const t0 = Date.now()
      const raw = await provider.analyze(buildAnalyzeContents(input))
      const analysis = parseAnalysis(raw)
      console.log(`${provider.name} analyze: ${Date.now() - t0} ms`, analysis && { urgency: analysis.urgency, category: analysis.category, credibility: analysis.credibility, reply: analysis.patient_reply })
      expect(analysis).not.toBeNull()
    })

    test(`${provider.name}: clarify streams a question or READY`, { timeout: 60_000 }, async () => {
      const t0 = Date.now()
      let first = 0
      let text = ''
      for await (const chunk of provider.streamClarify(buildClarifyContents({ ...input, messages: [{ role: 'patient', content: 'Hamshira yomon munosabatda bo‘ldi' }] }))) {
        if (!first) first = Date.now() - t0
        text += chunk
      }
      console.log(`${provider.name} clarify: first chunk ${first} ms, total ${Date.now() - t0} ms ->`, JSON.stringify(text.slice(0, 120)))
      expect(text.length).toBeGreaterThan(0)
    })
  }
})
