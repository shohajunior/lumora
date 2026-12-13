const TURNED_COMMA = String.fromCharCode(0x02bb)
const GLOTTAL = String.fromCharCode(0x02bc)
const APOSTROPHE_CLASS = `[${[0x27, 0x2018, 0x2019, 0x60, 0x02bc, 0x02bb].map((c) => String.fromCharCode(c)).join('')}]`

const PLAIN_APOSTROPHE_CLASS = `[${[0x27, 0x2018, 0x2019, 0x60].map((c) => String.fromCharCode(c)).join("")}]`

const AFTER_O_OR_G = new RegExp(`([oOgG])${APOSTROPHE_CLASS}`, 'g')
const INSIDE_WORD = new RegExp(`(?<=\\p{L})${PLAIN_APOSTROPHE_CLASS}(?=\\p{L})`, 'gu')

export function normalizeUzbek(text: string): string {
  return text.replace(AFTER_O_OR_G, `$1${TURNED_COMMA}`).replace(INSIDE_WORD, GLOTTAL)
}
