import fs from 'node:fs'
import path from 'node:path'
import QRCode from 'qrcode'

const base = process.argv[2] ?? 'https://medovoz.vercel.app'
const out = path.resolve('for-presentation/qr')
fs.mkdirSync(out, { recursive: true })

const codes = [
  ['demo-ward-214', 'Kardiologiya · 214-palata'],
  ['demo-ward-305', 'Jarrohlik · 305-palata'],
  ['demo-ward-108', 'Pediatriya · 108-palata'],
  ['demo-reception', 'Qabulxona'],
  ['demo-queue', 'Navbat zali'],
  ['demo-lab', 'Laboratoriya'],
  ['demo-dr-karimova', 'Dr. Karimova (stomatolog)'],
  ['demo-dr-rahimov', 'Dr. Rahimov (kardiolog)'],
  ['demo-dr-tursunova', 'Dr. Tursunova (pediatr)'],
]

const cards = []
for (const [token, label] of codes) {
  const url = `${base}/q/${token}`
  await QRCode.toFile(path.join(out, `${token}.png`), url, { width: 800, margin: 2, color: { dark: '#1E2A22', light: '#FFFFFF' } })
  const svg = await QRCode.toString(url, { type: 'svg', margin: 1, color: { dark: '#1E2A22', light: '#FFFFFF' } })
  cards.push(`<figure><div class="qr">${svg}</div><figcaption><b>${label}</b><span>${url}</span></figcaption></figure>`)
}

const html = `<!doctype html><html lang="uz"><head><meta charset="utf-8"><title>MedOvoz demo QR</title>
<style>
body{font-family:Manrope,Arial,sans-serif;margin:24px;color:#1E2A22}
h1{font-size:22px;margin:0 0 16px}
main{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
figure{margin:0;border:1px solid #E1E8DC;border-radius:16px;padding:16px;display:flex;flex-direction:column;align-items:center;gap:10px;break-inside:avoid}
.qr{width:220px;height:220px}.qr svg{width:100%;height:100%}
figcaption{display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center}
figcaption span{font-size:11px;color:#5E6B60}
@page{size:A4;margin:12mm}
</style></head><body><h1>MedOvoz — demo QR (Shifo klinikasi)</h1><main>${cards.join('')}</main></body></html>`
fs.writeFileSync(path.join(out, 'index.html'), html)
console.log(`wrote ${codes.length} QR codes to ${out}`)
