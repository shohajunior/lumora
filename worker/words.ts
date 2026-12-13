const BAD = ['fuck', 'shit', 'bitch', 'asshole', 'cunt', 'хуй', 'пизд', 'ебан', 'сука', 'бляд', 'qotaq', 'qotoq', 'jalab']

export function swears(text: string) {
  const n = text.toLowerCase()
  return BAD.some((word) => n.includes(word))
}
