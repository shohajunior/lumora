import type { FeedbackAnalysis } from './ai/schema.js'

const NUMBER = /\d+(?:[.,:]\d+)?/g

export function numbersIn(text: string): string[] {
  return (text.normalize('NFKC').match(NUMBER) ?? []).map((n) => n.replace(',', '.'))
}

export function ungroundedNumbers(analysis: FeedbackAnalysis, patientText: string, placeLabel: string): string[] {
  const allowed = new Set([...numbersIn(patientText), ...numbersIn(placeLabel)])
  const claimed = [analysis.title, analysis.summary, analysis.translations.uz, analysis.translations.ru, analysis.translations.en].flatMap(numbersIn)
  return [...new Set(claimed)].filter((n) => !allowed.has(n))
}

export const UNGROUNDED_REASON = 'ungrounded_number'
export const UNGROUNDED_CREDIBILITY_CAP = 55

export function applyGrounding(analysis: FeedbackAnalysis, patientText: string, placeLabel: string): FeedbackAnalysis {
  if (ungroundedNumbers(analysis, patientText, placeLabel).length === 0) return analysis
  return {
    ...analysis,
    credibility: Math.min(analysis.credibility, UNGROUNDED_CREDIBILITY_CAP),
    credibility_reasons: [...analysis.credibility_reasons.filter((r) => r !== UNGROUNDED_REASON), UNGROUNDED_REASON].slice(0, 5),
  }
}
