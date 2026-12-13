import { useState } from 'react'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { FONT } from '@/features/admin/ui'

const HELLO_HOUR = new Date().getHours()

type Card = { slug: string; name: string; trust: number; realityGap: number }
type Line = { role: 'user' | 'ai'; content: string; venues?: Card[] }

export function AskDock({ name }: { name: string }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [lines, setLines] = useState<Line[]>([])
  const hello = HELLO_HOUR < 12 ? t('pitch.dock.morning') : HELLO_HOUR < 18 ? t('pitch.dock.afternoon') : t('pitch.dock.evening')
  const ideas = [t('pitch.dock.s1'), t('pitch.dock.s2'), t('pitch.dock.s3')]

  async function send(message: string) {
    const content = message.trim()
    if (!content || busy) return
    const history = [...lines, { role: 'user' as const, content }]
    setLines(history)
    setText('')
    setBusy(true)
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: content, messages: history.map(({ role, content: c }) => ({ role, content: c })) }),
      })
      const data = (await res.json()) as { reply?: string; venues?: Card[] }
      setLines((cur) => [...cur, { role: 'ai', content: data.reply || t('pitch.dock.fail'), venues: data.venues }])
    } catch {
      setLines((cur) => [...cur, { role: 'ai', content: t('pitch.dock.fail') }])
    }
    setBusy(false)
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={t('pitch.dock.title')} style={{ position: 'fixed', right: 20, bottom: 20, zIndex: 50, height: 52, padding: '0 18px', border: 0, borderRadius: 999, background: '#FDCC0D', color: '#111', fontFamily: FONT, fontWeight: 750, fontSize: 15, boxShadow: '0 10px 30px rgba(17,17,17,0.16)', cursor: 'pointer', display: open ? 'none' : 'inline-flex', alignItems: 'center' }}>
        {t('pitch.dock.title')}
      </button>
      {open && (
        <aside className="ask-panel" style={{ position: 'fixed', top: 12, right: 12, bottom: 12, width: 'min(400px, calc(100vw - 24px))', zIndex: 60, background: '#fff', color: '#111', border: '1px solid #E7E7E7', borderRadius: 16, boxShadow: '0 24px 80px rgba(17,17,17,0.18)', display: 'flex', flexDirection: 'column', fontFamily: FONT, overflow: 'hidden' }}>
          <div style={{ height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px 0 16px', borderBottom: '1px solid #EFEFEF' }}>
            <strong style={{ fontSize: 14 }}>{t('pitch.dock.title')}</strong>
            <button type="button" onClick={() => setOpen(false)} aria-label={t('pitch.dock.close')} style={{ width: 36, height: 36, border: 0, background: 'transparent', cursor: 'pointer' }}><X size={18} /></button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12, backgroundImage: 'radial-gradient(#E6E6E6 1px, transparent 1px)', backgroundSize: '16px 16px' }}>
            {lines.length === 0 && (
              <>
                <div style={{ marginTop: 28, textAlign: 'center' }}>
                  <h2 style={{ margin: '0 0 6px', fontSize: 26, letterSpacing: '-0.03em' }}>{hello}{name ? `, ${name}` : ''}.</h2>
                  <p style={{ margin: 0, color: '#666' }}>{t('pitch.dock.sub')}</p>
                </div>
                {ideas.map((idea) => (
                  <button key={idea} type="button" onClick={() => void send(idea)} style={{ textAlign: 'left', padding: '12px 14px', borderRadius: 12, border: '1px solid #E6E6E6', background: '#fff', cursor: 'pointer', font: 'inherit', fontWeight: 600 }}>{idea}</button>
                ))}
              </>
            )}
            {lines.map((line, i) => (
              <div key={i} style={{ alignSelf: line.role === 'user' ? 'flex-end' : 'stretch', maxWidth: line.role === 'user' ? '88%' : '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <p style={{ margin: 0, padding: '10px 12px', borderRadius: 14, background: line.role === 'user' ? '#111' : '#fff', color: line.role === 'user' ? '#fff' : '#111', border: line.role === 'ai' ? '1px solid #E6E6E6' : 'none' }}>{line.content}</p>
                {line.venues?.map((v) => (
                  <Link key={v.slug} to={`/h/${v.slug}`} style={{ background: '#fff', border: '1px solid #E6E6E6', borderRadius: 12, padding: '10px 12px', color: '#111', textDecoration: 'none', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ fontWeight: 700 }}>{v.name}</span>
                    <span style={{ fontVariantNumeric: 'tabular-nums' }}>{(v.trust / 10).toFixed(1)}/10</span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); void send(text) }} style={{ display: 'flex', gap: 8, padding: 12, borderTop: '1px solid #EFEFEF' }}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('pitch.dock.placeholder')} style={{ flex: 1, height: 44, borderRadius: 12, border: '1px solid #E4E4E4', padding: '0 12px', font: 'inherit' }} />
            <button type="submit" disabled={busy} style={{ width: 44, height: 44, border: 0, borderRadius: 999, background: '#111', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>↑</button>
          </form>
        </aside>
      )}
    </>
  )
}
