const STEMS = [
  'пизд', 'бляд', 'блят', 'хуй', 'хуе', 'хуя', 'ебан', 'ебат', 'ебал', 'ебуч', 'заеб', 'уеб', 'мудак', 'мудил', 'пидор', 'пидар', 'пидр', 'гандон', 'залуп',

  'jalab', 'qanjiq', 'sikaman', 'sikdim', 'sikib', 'onangni',

  'жалаб', 'қанжиқ', 'онангни',
]
const EXACT = ['сука', 'суки', 'суке', 'суку', 'сукой', 'сучка', 'сучки', 'сучара']

const WORD = String.raw`[\p{L}\p{N}]`
const re = new RegExp(
  `(?<!${WORD})(?:(?:${STEMS.join('|')})${WORD}*|(?:${EXACT.join('|')}))(?!${WORD})`,
  'giu',
)

export function maskProfanity(text: string): { text: string; hadProfanity: boolean } {
  let hadProfanity = false
  const out = text.replace(re, () => {
    hadProfanity = true
    return '***'
  })
  return { text: out, hadProfanity }
}
