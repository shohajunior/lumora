import { splitHighlights } from './highlight'

export type RevealPart =
  | { kind: 'space'; text: string }
  | { kind: 'word'; text: string; index: number }

  | { kind: 'mark'; text: string; index: number }

const wordsIn = (s: string): number => s.split(/\s+/).filter(Boolean).length

export function revealParts(text: string, highlights?: readonly string[]): { parts: RevealPart[]; words: number } {
  const parts: RevealPart[] = []
  let index = 0
  for (const seg of splitHighlights(text, highlights)) {
    if (seg.mark) {
      parts.push({ kind: 'mark', text: seg.text, index })
      index += wordsIn(seg.text)
      continue
    }
    for (const token of seg.text.split(/(\s+)/)) {
      if (token === '') continue
      if (/^\s+$/.test(token)) parts.push({ kind: 'space', text: token })
      else parts.push({ kind: 'word', text: token, index: index++ })
    }
  }
  return { parts, words: index }
}
