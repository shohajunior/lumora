import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { C, glass } from '@/features/admin/ui'

type VenueCard = { slug: string; name: string; photo?: string; trust?: number; realityGap?: number }
type Message = { role: 'user' | 'ai'; content: string; venues?: VenueCard[]; ai?: boolean }

export default function Chat() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const started = useRef(false)
  const end = useRef<HTMLDivElement>(null)

  const send = async (value: string, history: Message[]) => {
    const content = value.trim()
    if (!content) return
    const next: Message[] = [...history, { role: 'user', content }]
    setMessages(next)
    setText('')
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: content, messages: next.map((m) => ({ role: m.role, content: m.content })) }),
      })
      const body = (await res.json()) as { reply?: string; venues?: VenueCard[]; ai?: boolean }
      if (!res.ok || !body.reply) throw new Error('fail')
      setMessages([...next, { role: 'ai', content: body.reply, venues: body.venues, ai: body.ai }])
    } catch {
      setError(t('w.flow.fail'))
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (started.current) return
    started.current = true
    void send(params.get('q') ?? '', [])
  })

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [messages, busy])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!busy) void send(text, messages)
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 760, width: '100%', margin: '0 auto', minHeight: '60vh' }}>
      <h1 style={{ margin: 0, fontSize: 'clamp(28px, 5vw, 36px)', fontWeight: 650, letterSpacing: '-0.03em' }}>{t('w.flow.ask')}</h1>
      <div aria-live="polite" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <p style={{ margin: 0, maxWidth: '85%', padding: '12px 16px', borderRadius: 18, lineHeight: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', background: m.role === 'user' ? '#FFF4C4' : '#fff', border: `1px solid ${m.role === 'user' ? '#FDCC0D' : '#E3E8F0'}` }}>{m.content}</p>
            {m.venues && m.venues.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, width: '100%' }}>
                {m.venues.map((v) => (
                  <Link key={v.slug} to={`/h/${v.slug}`} style={{ ...glass, textDecoration: 'none', color: C.ink, overflow: 'hidden' }}>
                    {v.photo && <img src={v.photo} alt="" style={{ width: '100%', height: 120, objectFit: 'cover', display: 'block' }} />}
                    <span style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 14 }}>
                      <strong>{v.name}</strong>
                      <span style={{ fontSize: 14, color: C.muted }}>
                        {t('w.trust')} {typeof v.trust === 'number' ? (v.trust / 10).toFixed(1) : '–'}/10 · {t('w.gap')} {v.realityGap ?? '–'}%
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
        {busy && (
          <span className="typing" aria-label={t('w.flow.working')}>
            <i className="typing-dot" />
            <i className="typing-dot" />
            <i className="typing-dot" />
          </span>
        )}
        {error && <span role="alert" style={{ fontWeight: 600 }}>{error}</span>}
        <div ref={end} />
      </div>
      <form onSubmit={submit} style={{ display: 'flex', gap: 12, position: 'sticky', bottom: 0, padding: '12px 0', background: '#fff' }}>
        <input value={text} maxLength={500} onChange={(e) => setText(e.target.value)} aria-label={t('w.flow.ask')} placeholder={t('w.flow.placeholder')} style={{ flex: 1, minWidth: 0, height: 48, borderRadius: 12, border: '1px solid #E6E6E6', padding: '0 14px', fontFamily: 'inherit', fontSize: 16 }} />
        <button type="submit" disabled={busy || !text.trim()} style={{ height: 48, padding: '0 22px', border: 'none', borderRadius: 12, background: '#FDCC0D', color: '#111', fontFamily: 'inherit', fontSize: 16, fontWeight: 700, cursor: 'pointer' }}>{t('w.flow.send')}</button>
      </form>
    </section>
  )
}
