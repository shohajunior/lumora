import type { FeedbackAnalysis } from '../../server/ai/schema'
import type { Lang } from '@/i18n/detect'

export function titleOf(analysis: Pick<FeedbackAnalysis, 'title' | 'title_translations'>, lang: Lang): string {
  return analysis.title_translations?.[lang] || analysis.title
}
