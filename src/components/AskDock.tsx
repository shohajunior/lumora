import { useState, type ReactNode } from 'react'
import { ArrowUp, GitCompare, MapPin, Waves, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { FONT } from '@/features/admin/ui'

const HELLO_HOUR = new Date().getHours()

type Card = { slug: string; name: string; trust: number; realityGap: number }
type Line = { role: 'user' | 'ai'; content: string; venues?: Card[] }

function Spark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#2F6FED" d="M12 1.2 13.5 8.2 20.6 9.6 13.5 11 12 18 10.5 11 3.4 9.6 10.5 8.2Z" />
      <path fill="#2F6FED" d="M19.2 14.2 19.8 16.4 22 17 19.8 17.6 19.2 19.8 18.6 17.6 16.4 17 18.6 16.4Z" />
      <circle cx="5.2" cy="16.8" r="1.15" fill="#2F6FED" />
    </svg>
  )
}

export function AskDock({ name }: { name: string }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [lines, setLines] = useState<Line[]>([])
  const hello = HELLO_HOUR < 12 ? t('pitch.dock.morning') : HELLO_HOUR < 18 ? t('pitch.dock.afternoon') : t('pitch.dock.evening')
  const ideas: { icon: ReactNode; title: string; hint: string; q: string }[] = [
    { icon: <MapPin size={16} />, title: t('pitch.dock.s1t'), hint: t('pitch.dock.s1d'), q: t('pitch.dock.s1') },
    { icon: <GitCompare size={16} />, title: t('pitch.dock.s2t'), hint: t('pitch.dock.s2d'), q: t('pitch.dock.s2') },
    { icon: <Waves size={16} />, title: t('pitch.dock.s3t'), hint: t('pitch.dock.s3d'), q: t('pitch.dock.s3') },
  ]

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
      <button type="button" onClick={() => setOpen(true)} aria-label={t('pitch.dock.title')} style={{ position: 'fixed', right: 20, bottom: 20, zIndex: 50, height: 52, padding: '0 16px 0 18px', border: 0, borderRadius: 999, background: '#FDCC0D', color: '#111', fontFamily: FONT, fontWeight: 750, fontSize: 15, boxShadow: '0 10px 30px rgba(17,17,17,0.16)', cursor: 'pointer', display: open ? 'none' : 'inline-flex', alignItems: 'center', gap: 8 }}>
        {t('pitch.dock.title')}
        <Spark />
      </button>
      {open && (
        <aside className="ask-panel" style={{ position: 'fixed', top: 12, right: 12, bottom: 12, width: 'min(420px, calc(100vw - 24px))', zIndex: 60, background: '#fff', color: '#111', border: '1px solid #E7E7E7', borderRadius: 18, boxShadow: '0 24px 80px rgba(17,17,17,0.18)', display: 'flex', flexDirection: 'column', fontFamily: FONT, overflow: 'hidden' }}>
          <div style={{ height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 10px 0 18px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 15 }}>
              <Spark />
              {t('pitch.dock.title')}
            </span>
            <button type="button" onClick={() => setOpen(false)} aria-label={t('pitch.dock.close')} style={{ width: 36, height: 36, border: 0, borderRadius: 10, background: 'transparent', cursor: 'pointer' }}><X size={18} /></button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px 20px 20px', display: 'flex', flexDirection: 'column', gap: 14, backgroundImage: 'radial-gradient(#E4E4E4 1px, transparent 1px)', backgroundSize: '18px 18px' }}>
            {lines.length === 0 && (
              <>
                <div style={{ margin: '36px 8px 8px', textAlign: 'center' }}>
                  <h2 style={{ margin: '0 0 8px', fontSize: 28, fontWeight: 650, letterSpacing: '-0.03em' }}>{hello}{name ? `, ${name}` : ''}.</h2>
                  <p style={{ margin: 0, color: '#6B6B6B', fontSize: 16 }}>{t('pitch.dock.sub')}</p>
                </div>
                {ideas.map((idea) => (
                  <button key={idea.q} type="button" onClick={() => void send(idea.q)} style={{ textAlign: 'left', padding: '14px 14px', borderRadius: 14, border: '1px solid #E6E6E6', background: '#fff', cursor: 'pointer', font: 'inherit', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <span style={{ width: 32, height: 32, borderRadius: 8, background: '#F4F6FA', color: '#111', display: 'grid', placeItems: 'center', flex: 'none' }}>{idea.icon}</span>
                    <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                      <strong style={{ fontSize: 15 }}>{idea.title}</strong>
                      <span style={{ fontSize: 13, color: '#6B6B6B', fontWeight: 500 }}>{idea.hint}</span>
                    </span>
                  </button>
                ))}
              </>
            )}
            {lines.map((line, i) => (
              <div key={i} style={{ alignSelf: line.role === 'user' ? 'flex-end' : 'stretch', maxWidth: line.role === 'user' ? '88%' : '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <p style={{ margin: 0, padding: '12px 14px', borderRadius: 16, background: line.role === 'user' ? '#111' : '#fff', color: line.role === 'user' ? '#fff' : '#111', border: line.role === 'ai' ? '1px solid #E6E6E6' : 'none', lineHeight: 1.45 }}>{line.content}</p>
                {line.venues?.map((v) => (
                  <Link key={v.slug} to={`/h/${v.slug}`} style={{ background: '#fff', border: '1px solid #E6E6E6', borderRadius: 14, padding: '12px 14px', color: '#111', textDecoration: 'none', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ fontWeight: 700 }}>{v.name}</span>
                    <span style={{ fontVariantNumeric: 'tabular-nums' }}>{(v.trust / 10).toFixed(1)}/10</span>
                  </Link>
                ))}
              </div>
            ))}
            {busy && (
              <span className="typing" aria-label={t('pitch.dock.sub')}>
                <i className="typing-dot" />
                <i className="typing-dot" />
                <i className="typing-dot" />
              </span>
            )}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); void send(text) }} style={{ display: 'flex', gap: 8, alignItems: 'center', margin: 12, padding: '6px 6px 6px 14px', border: '1px solid #E4E4E4', borderRadius: 16, background: '#fff' }}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('pitch.dock.placeholder')} style={{ flex: 1, height: 40, border: 0, outline: 'none', background: 'transparent', font: 'inherit', fontSize: 15 }} />
            <button type="submit" disabled={busy || !text.trim()} aria-label={t('pitch.dock.send')} style={{ width: 40, height: 40, border: 0, borderRadius: 999, background: text.trim() ? '#FDCC0D' : '#F2F2F2', color: '#111', display: 'grid', placeItems: 'center', cursor: 'pointer' }}>
              <ArrowUp size={18} strokeWidth={2.4} />
            </button>
          </form>
        </aside>
      )}
    </>
  )
}
