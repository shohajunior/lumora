import fs from 'node:fs'
import { LEGAL, LEGAL_KINDS } from '../src/legal/content.ts'
import { LEGAL_UPDATED } from '../src/legal/config.ts'
const lang = 'ru' as const
const out = [`# MedOvoz: юридические документы`, ``, `Обновлено: ${LEGAL_UPDATED}. Это тексты, которые показаны на сайте (разделы «Политика конфиденциальности», «Условия использования», «Правила отзывов»). Источник текстов: \`src/legal/content.ts\` (русский, узбекский, английский). Если меняете текст, меняйте в нём, а этот файл обновляйте командой \`npm run legal:export\`.`, ``, `> Подготовлено командой проекта без участия юриста. Перед промышленным запуском документы должен проверить юрист (список вопросов в [legal-notes.md](legal-notes.md)).`, ``]
for (const k of LEGAL_KINDS) {
  const d = LEGAL[lang][k]
  out.push(`## ${d.title}`, ``, `_${d.lead}_`, ``)
  for (const s of d.sections) out.push(`### ${s.h}`, ``, ...s.p.flatMap((p) => [p, '']))
}
fs.writeFileSync('docs/legal.md', out.join('\n'))
console.log('ok', out.length)
