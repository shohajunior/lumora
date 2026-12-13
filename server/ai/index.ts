import { claudeProvider } from './claude.js'
import { geminiProvider } from './gemini.js'
import { pickProviderName, type AiProvider } from './provider.js'

export function getAi(): AiProvider {
  return pickProviderName() === 'claude' ? claudeProvider : geminiProvider
}
