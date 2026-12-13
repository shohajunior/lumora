export type PiiKind = 'phone' | 'passport' | 'email' | 'pinfl'

const SEP = String.raw`[\s\-().]*`

const RULES: Array<{ kind: PiiKind; re: RegExp; replacement: string }> = [
  { kind: 'email', re: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, replacement: '[email]' },
  { kind: 'pinfl', re: /(?<!\d)\d{14}(?!\d)/g, replacement: '[JSHSHIR]' },
  { kind: 'passport', re: /(?<![A-Za-z])[A-Za-z]{2}\s?\d{7}(?!\d)/g, replacement: '[pasport]' },
  {
    kind: 'phone',
    re: new RegExp(String.raw`(?<!\d)(?:\+\s*)?998${SEP}\d{2}${SEP}\d{3}${SEP}\d{2}${SEP}\d{2}(?!\d)`, 'g'),
    replacement: '[telefon]',
  },
  {
    kind: 'phone',
    re: new RegExp(String.raw`(?<!\d)\(?\d{2}${SEP}\d{3}${SEP}\d{2}${SEP}\d{2}(?!\d)`, 'g'),
    replacement: '[telefon]',
  },
]

export function redactPii(text: string): { text: string; found: PiiKind[] } {
  const found = new Set<PiiKind>()
  let out = text
  for (const { kind, re, replacement } of RULES) {
    out = out.replace(re, () => {
      found.add(kind)
      return replacement
    })
  }
  return { text: out, found: [...found] }
}
