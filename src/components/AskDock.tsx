import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUp, ChevronDown, GitCompare, MapPin, Mic, Waves, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { FONT } from '@/features/admin/ui'
import { useVoiceRecorder } from '@/features/patient/useVoiceRecorder'

const HELLO_HOUR = new Date().getHours()
const LETTERS = ['A', 'B', 'C', 'D']

type Card = { slug: string; name: string; trust: number; realityGap: number; photo?: string }
type Line = {
  role: 'user' | 'ai'
  content: string
  venues?: Card[]
  choices?: string[]
  locate?: boolean
  steps?: string[]
  openSteps?: boolean
}

function Bee() {
  return <img src="/logo-mark.png" alt="" width={22} height={22} style={{ width: 22, height: 22, display: 'block' }} />
}

export function AskDock({ name }: { name: string }) {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const holding = useRef(false)
  const voice = useVoiceRecorder()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [lines, setLines] = useState<Line[]>([])
  const [steps, setSteps] = useState<string[]>([])
  const [stepsOpen, setStepsOpen] = useState(true)
  const hello = HELLO_HOUR < 12 ? t('pitch.dock.morning') : HELLO_HOUR < 18 ? t('pitch.dock.afternoon') : t('pitch.dock.evening')
  const ideas: { icon: ReactNode; title: string; hint: string; q: string }[] = [
    { icon: <MapPin size={16} />, title: t('pitch.dock.s1t'), hint: t('pitch.dock.s1d'), q: t('pitch.dock.s1') },
    { icon: <GitCompare size={16} />, title: t('pitch.dock.s2t'), hint: t('pitch.dock.s2d'), q: t('pitch.dock.s2') },
    { icon: <Waves size={16} />, title: t('pitch.dock.s3t'), hint: t('pitch.dock.s3d'), q: t('pitch.dock.s3') },
  ]

  useEffect(() => {
    if (!busy) return
    const labels = [t('pitch.dock.step1'), t('pitch.dock.step2'), t('pitch.dock.step3')]
    setSteps([labels[0]])
    setStepsOpen(true)
    const a = window.setTimeout(() => setSteps(labels.slice(0, 2)), 500)
    const b = window.setTimeout(() => setSteps(labels), 1000)
    return () => {
      window.clearTimeout(a)
      window.clearTimeout(b)
    }
  }, [busy, t])

  async function send(message: string, force = false) {
    const content = message.trim()
    if (!content || (busy && !force)) return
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
      const data = (await res.json()) as { reply?: string; venues?: Card[]; choices?: string[]; locate?: boolean }
      setLines((cur) => [...cur, {
        role: 'ai',
        content: data.reply || t('pitch.dock.fail'),
        venues: data.venues,
        choices: data.choices,
        locate: data.locate,
        steps: [t('pitch.dock.step1'), t('pitch.dock.step2'), t('pitch.dock.step3')],
        openSteps: false,
      }])
    } catch {
      setLines((cur) => [...cur, { role: 'ai', content: t('pitch.dock.fail') }])
    }
    setBusy(false)
  }

  async function pressMic(e: React.PointerEvent<HTMLButtonElement>) {
    if (text.trim() || busy) return
    e.preventDefault()
    holding.current = true
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* pointerup still lands */ }
    await voice.start()
    if (!holding.current) voice.cancel()
  }

  async function releaseMic() {
    if (!holding.current) return
    holding.current = false
    if (voice.state !== 'recording') return
    const blob = await voice.stop()
    if (!blob) return
    const form = new FormData()
    form.append('audio', blob, 'voice.webm')
    form.append('lang', i18n.language.slice(0, 2))
    setBusy(true)
    try {
      const res = await fetch('/api/stt', { method: 'POST', body: form })
      const data = (await res.json()) as { text?: string }
      if (data.text) await send(data.text, true)
      else setBusy(false)
    } catch {
      setBusy(false)
    }
  }

  async function allowLocation(index: number) {
    const pos = await new Promise<GeolocationPosition | null>((resolve) => {
      if (!navigator.geolocation) {
        resolve(null)
        return
      }
      navigator.geolocation.getCurrentPosition((p) => resolve(p), () => resolve(null), { enableHighAccuracy: true, timeout: 8000 })
    })
    setLines((cur) => cur.map((line, i) => (i === index ? { ...line, locate: false } : line)))
    if (!pos) return
    await send(`Near ${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`)
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={t('pitch.dock.title')} style={{ position: 'fixed', right: 20, bottom: 20, zIndex: 50, height: 52, padding: '0 16px 0 18px', border: 0, borderRadius: 999, background: '#FDCC0D', color: '#111', fontFamily: FONT, fontWeight: 750, fontSize: 15, boxShadow: '0 10px 30px rgba(17,17,17,0.16)', cursor: 'pointer', display: open ? 'none' : 'inline-flex', alignItems: 'center', gap: 8 }}>
        {t('pitch.dock.title')}
        <Bee />
      </button>
      {open && (
        <aside className="ask-panel" style={{ position: 'fixed', top: 12, right: 12, bottom: 12, width: 'min(420px, calc(100vw - 24px))', zIndex: 60, background: '#fff', color: '#111', border: '1px solid #E7E7E7', borderRadius: 18, boxShadow: '0 24px 80px rgba(17,17,17,0.18)', display: 'flex', flexDirection: 'column', fontFamily: FONT, overflow: 'hidden' }}>
          <div style={{ height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 10px 0 18px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 15 }}>
              <Bee />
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
                {line.steps && line.steps.length > 0 && (
                  <button type="button" onClick={() => setLines((cur) => cur.map((row, n) => (n === i ? { ...row, openSteps: !row.openSteps } : row)))} style={{ alignSelf: 'flex-start', border: 0, background: 'transparent', font: 'inherit', fontSize: 13, color: '#666', display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                    {t('pitch.dock.work')} · {line.steps.length}
                    <ChevronDown size={14} style={{ transform: line.openSteps ? 'rotate(180deg)' : 'none' }} />
                  </button>
                )}
                {line.openSteps && line.steps?.map((step) => (
                  <span key={step} style={{ fontSize: 14, color: '#444', paddingLeft: 10, borderLeft: '2px solid #E6E6E6' }}>{step}</span>
                ))}
                {line.content && <p style={{ margin: 0, padding: '12px 14px', borderRadius: 16, background: line.role === 'user' ? '#111' : '#fff', color: line.role === 'user' ? '#fff' : '#111', border: line.role === 'ai' ? '1px solid #E6E6E6' : 'none', lineHeight: 1.45 }}>{line.content}</p>}
                {line.venues?.map((v) => (
                  <Link key={v.slug} to={`/h/${v.slug}`} onClick={() => setOpen(false)} style={{ background: '#fff', border: '1px solid #E6E6E6', borderRadius: 14, color: '#111', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
                    {v.photo && <img src={v.photo} alt="" style={{ width: 84, height: 64, objectFit: 'cover', display: 'block', flex: 'none' }} />}
                    <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flex: 1, padding: '10px 12px 10px 0', fontWeight: 700 }}>
                      <span>{v.name}</span>
                      <span style={{ fontVariantNumeric: 'tabular-nums' }}>{(v.trust / 10).toFixed(1)}/10</span>
                    </span>
                  </Link>
                ))}
                {line.choices && line.choices.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {line.choices.map((choice, n) => (
                      <button key={choice} type="button" onClick={() => void send(choice)} style={{ textAlign: 'left', padding: '10px 12px', borderRadius: 12, border: '1px solid #E6E6E6', background: '#fff', font: 'inherit', cursor: 'pointer', display: 'flex', gap: 10 }}>
                        <strong>{LETTERS[n]}</strong>
                        <span>{choice}</span>
                      </button>
                    ))}
                  </div>
                )}
                {line.locate && (
                  <div style={{ background: '#fff', border: '1px solid #E6E6E6', borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><MapPin size={16} /> {t('pitch.dock.locAsk')}</span>
                    <span style={{ display: 'flex', gap: 8 }}>
                      <button type="button" onClick={() => void allowLocation(i)} style={{ height: 36, padding: '0 12px', border: 0, borderRadius: 10, background: '#111', color: '#fff', fontWeight: 700 }}>{t('pitch.dock.allow')}</button>
                      <button type="button" onClick={() => setLines((cur) => cur.map((row, n) => (n === i ? { ...row, locate: false } : row)))} style={{ height: 36, padding: '0 12px', borderRadius: 10, border: '1px solid #E6E6E6', background: '#fff' }}>{t('pitch.dock.deny')}</button>
                    </span>
                  </div>
                )}
              </div>
            ))}
            {busy && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <button type="button" onClick={() => setStepsOpen((v) => !v)} style={{ alignSelf: 'flex-start', border: 0, background: 'transparent', font: 'inherit', fontSize: 13, color: '#666', display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                  {t('pitch.dock.work')} · {steps.length}
                  <ChevronDown size={14} style={{ transform: stepsOpen ? 'rotate(180deg)' : 'none' }} />
                </button>
                {stepsOpen && steps.map((step) => (
                  <span key={step} style={{ fontSize: 14, color: '#444', paddingLeft: 10, borderLeft: '2px solid #E6E6E6' }}>{step}</span>
                ))}
              </div>
            )}
          </div>
          <form className="ask-bar" onSubmit={(e) => { e.preventDefault(); void send(text) }} style={{ position: 'relative', display: 'flex', height: 52, alignItems: 'center', margin: 12, borderRadius: 999, background: '#fff', border: '1px solid #E6E6E6' }}>
            <span aria-hidden style={{ width: 34, height: 34, marginLeft: 8, borderRadius: 999, background: '#FDCC0D', display: 'grid', placeItems: 'center', flex: 'none' }}><Bee /></span>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('pitch.dock.placeholder')} aria-label={t('pitch.dock.placeholder')} style={{ flex: 1, minWidth: 0, height: 40, marginLeft: 10, border: 0, outline: 'none', background: 'transparent', font: 'inherit', fontSize: 15 }} />
            <button
              type="button"
              disabled={busy && voice.state !== 'recording'}
              aria-label={text.trim() ? t('pitch.dock.send') : t('pitch.qr.record')}
              onClick={() => { if (text.trim()) void send(text) }}
              onPointerDown={(e) => void pressMic(e)}
              onPointerUp={() => void releaseMic()}
              onPointerCancel={() => void releaseMic()}
              onContextMenu={(e) => e.preventDefault()}
              style={{ width: 38, height: 38, marginRight: 7, border: 0, borderRadius: 999, background: voice.state === 'recording' ? '#111' : '#FDCC0D', color: voice.state === 'recording' ? '#fff' : '#111', display: 'grid', placeItems: 'center', cursor: 'pointer', flex: 'none', touchAction: 'none' }}
            >
              {text.trim() ? <ArrowUp size={18} strokeWidth={2.4} /> : <Mic size={16} />}
            </button>
          </form>
        </aside>
      )}
    </>
  )
}
