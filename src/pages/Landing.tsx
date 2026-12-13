import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { BadgeCheck, Building2, Camera, CameraOff, Check, CheckCircle2, Lock, MapPin, Mic, Search, ShieldCheck, Sparkles, Sun, User, WifiOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { localizeLabel } from '@/lib/localize'
import { CONTACT_EMAIL } from '@/legal/config'
import { recentVisits } from '@/lib/visits'
import { LiveQrPlate } from '@/components/LiveQrPlate'
import { C } from '@/features/admin/ui'
import { getTurnstileToken } from '@/lib/turnstile'
import { demoPlaces } from '@/features/sayro/demo'

const h2: CSSProperties = { margin: 0, fontSize: 'clamp(30px, 4vw, 40px)', fontWeight: 300, lineHeight: 1.15, letterSpacing: '-0.01em' }
const lead: CSSProperties = { margin: 0, fontSize: 17, color: C.muted }
const bigGreen: CSSProperties = {
  height: 52,
  padding: '0 28px',
  borderRadius: 999,
  background: C.green,
  color: C.onGreen,
  border: 'none',
  fontFamily: 'inherit',
  fontSize: 17,
  fontWeight: 600,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  textDecoration: 'none',
  whiteSpace: 'nowrap',
  boxSizing: 'border-box',
  cursor: 'pointer',
}
const bigWhite: CSSProperties = { ...bigGreen, background: C.white, color: C.ink, border: `1px solid ${C.line}` }
const input: CSSProperties = {
  height: 52,
  borderRadius: 14,
  border: `1px solid ${C.line}`,
  background: C.white,
  padding: '0 16px',
  fontFamily: 'inherit',
  fontSize: 17,
  fontWeight: 400,
  color: C.ink,
  boxSizing: 'border-box',
  width: '100%',
}

const WAVE = [6, 12, 18, 10, 22, 14, 20, 8, 16, 22, 12, 18, 10, 14, 6, 10, 16, 8]

function Wave({ color }: { color: string }) {
  return (
    <span style={{ flex: 1, display: 'flex', gap: 3, alignItems: 'center', height: 24, overflow: 'hidden' }} aria-hidden="true">
      {WAVE.map((h, i) => (
        <span key={i} style={{ flex: 'none', width: 3, height: h, borderRadius: 999, background: color }} />
      ))}
    </span>
  )
}

function Head({ title, text }: { title: string; text: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 640 }}>
      <h2 style={h2}>{title}</h2>
      <p style={lead}>{text}</p>
    </div>
  )
}

const shot: CSSProperties = { userSelect: 'none', WebkitUserSelect: 'none' }

function Laptop() {
  const { t } = useTranslation()
  return (
    <div className="product-shot" role="img" aria-label={t('w.hero.laptop')} style={{ ...shot, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div inert style={{ position: 'relative', width: '93%', boxSizing: 'border-box', padding: 'clamp(6px, 1.4vw, 14px)', borderRadius: '22px 22px 6px 6px', background: '#111111', boxShadow: '0 0 0 1px #051F44' }}>
        <span style={{ position: 'absolute', top: 5, left: '50%', transform: 'translateX(-50%)', width: 5, height: 5, borderRadius: 999, background: '#333333' }} />
        <div style={{ borderRadius: 8, overflow: 'hidden', background: '#FFFFFF' }}>
          <img src="/places/chimgan-pine.jpg" alt="" style={{ display: 'block', width: '100%', height: 420, objectFit: 'cover' }} />
          <div style={{ padding: '22px 24px 26px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <img src="/logo-mark.png" alt="" width={22} height={22} />
              <span style={{ fontSize: 14, fontWeight: 800, color: C.ink }}>Sayro</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-end' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em' }}>{t('w.hero.venue')}</span>
                <span style={{ fontSize: 14, color: C.muted, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={14} aria-hidden />
                  Chimgan
                </span>
              </div>
              <span style={{ fontSize: 56, fontWeight: 300, lineHeight: 0.9, fontVariantNumeric: 'tabular-nums' }}>{t('w.hero.trustValue')}</span>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[
                [t('w.hero.trustLabel'), t('w.hero.trustValue')],
                [t('w.hero.gapLabel'), t('w.hero.gapValue')],
                [t('w.hero.crowdLabel'), t('w.hero.crowdValue')],
              ].map(([k, v]) => (
                <span key={k} style={{ height: 32, padding: '0 12px', borderRadius: 999, background: C.white, border: `1px solid ${C.line}`, fontSize: 13, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {k} <span style={{ fontWeight: 400, color: C.muted }}>{v}</span>
                </span>
              ))}
            </div>
            <span style={{ fontSize: 14, color: C.muted }}>{t('w.hero.reviewsValue')}</span>
          </div>
        </div>
      </div>
      <div style={{ position: 'relative', width: '100%', height: 16, background: '#E6E6E6', borderRadius: '2px 2px 14px 14px', boxShadow: '0 24px 50px rgba(5,31,68,0.16)' }}>
        <span style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 120, height: 6, borderRadius: '0 0 8px 8px', background: '#CFCFCF' }} />
      </div>
    </div>
  )
}

function Phone() {
  const { t } = useTranslation()
  return (
    <div className="hero-phone product-shot" style={{ ...shot, width: 310, height: 640, flex: 'none' }}>
      {[
        { left: -3, top: 112, height: 26 },
        { left: -3, top: 160, height: 50 },
        { left: -3, top: 220, height: 50 },
        { right: -3, top: 180, height: 78 },
      ].map((b, i) => (
        <span key={i} aria-hidden="true" style={{ background: '#111111', position: 'absolute', width: 4, borderRadius: 2, ...b }} />
      ))}
      <figure
        inert
        aria-label={t('w.hero.phone')}
        style={{ position: 'relative', margin: 0, width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 54, border: '10px solid #111111', background: '#FFFFFF', overflow: 'hidden', padding: '52px 16px 28px', display: 'flex', flexDirection: 'column', gap: 10, boxShadow: '0 24px 60px rgba(5,31,68,0.18)' }}
      >
        <span aria-hidden="true" style={{ position: 'absolute', top: 10, left: '50%', transform: 'translateX(-50%)', width: 92, height: 27, borderRadius: 999, background: '#0B0F0C' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <img src="/logo-mark.png" alt="" width={22} height={22} style={{ width: 22, height: 22, objectFit: 'contain' }} />
          <span style={{ fontSize: 14, fontWeight: 800, color: C.ink }}>Sayro</span>
          <span aria-hidden="true" style={{ marginLeft: 'auto', width: 32, height: 32, boxSizing: 'border-box', borderRadius: 999, border: `1px solid ${C.line}`, background: C.white, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <Lock size={14} strokeWidth={2} color={C.ink} />
          </span>
        </div>
        <span style={{ fontSize: 12, color: C.muted, paddingBottom: 6, borderBottom: `1px solid ${C.line}` }}>{t('w.hero.place')}</span>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <span aria-hidden="true" style={{ width: 26, height: 26, flex: 'none', borderRadius: 999, background: C.mist, color: C.ink, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={14} strokeWidth={2} aria-hidden />
            </span>
            <div style={{ background: C.honeyLight, borderRadius: '18px 18px 18px 6px', padding: '10px 13px', fontSize: 14, lineHeight: 1.45, maxWidth: '82%' }}>{t('w.hero.ask')}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <div style={{ background: C.greenLight, borderRadius: '18px 18px 6px 18px', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 8, maxWidth: '88%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 30, height: 30, flex: 'none', borderRadius: 999, background: C.green, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Mic size={14} color={C.onGreen} strokeWidth={2} />
                </span>
                <Wave color={C.ink} />
                <span style={{ fontSize: 12, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>0:18</span>
              </div>
              <span style={{ fontSize: 13, lineHeight: 1.4 }}>{t('w.hero.voice')}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <span aria-hidden="true" style={{ width: 26, height: 26, flex: 'none', borderRadius: 999, background: C.mist, color: C.ink, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={14} strokeWidth={2} aria-hidden />
            </span>
            <div style={{ background: C.honeyLight, borderRadius: '18px 18px 18px 6px', padding: '10px 13px', fontSize: 14, lineHeight: 1.45, maxWidth: '82%' }}>{t('w.hero.got')}</div>
          </div>
          <div style={{ background: C.white, border: `1px solid ${C.line}`, borderRadius: 16, padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>{t('w.hero.toChief')}</span>
            <span style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.4 }}>{t('w.hero.card')}</span>
            <span style={{ height: 40, borderRadius: 999, background: C.green, color: C.onGreen, fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t('w.hero.send')}</span>
          </div>
        </div>
        <span aria-hidden="true" style={{ position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)', width: 112, height: 4, borderRadius: 999, background: C.ink }} />
      </figure>
    </div>
  )
}

function StickySteps() {
  const { t } = useTranslation()
  const pin = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const steps = [
    { n: '01', title: t('w.how.s1'), text: t('w.how.s1b') },
    { n: '02', title: t('w.how.s2'), text: t('w.how.s2b') },
    { n: '03', title: t('w.how.s3'), text: t('w.how.s3b') },
  ]

  useEffect(() => {
    const el = pin.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onScroll = () => {
      if (reduced.matches || window.innerWidth < 900) return
      const total = el.offsetHeight - window.innerHeight
      if (total <= 0) return
      const passed = Math.min(Math.max(-el.getBoundingClientRect().top, 0), total)
      setActive(Math.min(steps.length - 1, Math.floor((passed / total) * steps.length)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [steps.length])

  const go = (i: number) => {
    const el = pin.current
    if (!el || window.innerWidth < 900) {
      setActive(i)
      return
    }
    const total = el.offsetHeight - window.innerHeight
    const top = el.getBoundingClientRect().top + window.scrollY + (total * (i + 0.2)) / steps.length
    window.scrollTo({ top, behavior: 'smooth' })
  }

  return (
    <section id="how" ref={pin} className="pin-wrap" style={{ scrollMarginTop: 96 }}>
      <div className="pin-sticky">
        <div>
          <Head title={t('w.how.title')} text={t('w.how.lead')} />
          <ol className="pin-steps">
            {steps.map((s, i) => (
              <li key={s.n} className={i === active ? 'is-active' : ''}>
                <button type="button" onClick={() => go(i)}>
                  <span className="pin-n">{s.n}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="pin-stage" aria-live="polite">
          <div className={active === 0 ? 'pin-panel is-on' : 'pin-panel'}>
            <div style={{ width: 250 }}>
              <LiveQrPlate />
            </div>
          </div>
          <div className={active === 1 ? 'pin-panel is-on' : 'pin-panel'}>
            <div className="product-shot pin-photo" style={shot}>
              <img src="/places/chimgan-pine.jpg" alt="" />
              <span>
                <Camera size={16} aria-hidden />
                {t('w.how.s2x')}
              </span>
            </div>
          </div>
          <div className={active === 2 ? 'pin-panel is-on' : 'pin-panel'}>
            <div className="product-shot pin-score" style={shot}>
              <span>{t('w.hero.trustLabel')}</span>
              <strong>{t('w.hero.trustValue')}</strong>
              <span>{t('w.hero.reviewsValue')}</span>
              <em>{t('w.how.s3x')}</em>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Plan({ name, price, unit, items, cta, href, featured, badge }: { name: string; price: string; unit?: string; items: string[]; cta: string; href: string; featured?: boolean; badge?: string }) {
  return (
    <article style={{ background: C.white, border: featured ? `2px solid ${C.green}` : `1px solid ${C.line}`, borderRadius: 24, padding: 28, display: 'flex', flexDirection: 'column', gap: 20, boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontSize: 17, fontWeight: 600 }}>{name}</span>
        {badge && <span style={{ height: 24, padding: '0 10px', borderRadius: 999, background: C.greenLight, fontSize: 13, fontWeight: 600, display: 'inline-flex', alignItems: 'center' }}>{badge}</span>}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 36, fontWeight: 300, lineHeight: 1 }}>{price}</span>
        {unit && <span style={{ fontSize: 15, color: C.muted }}>{unit}</span>}
      </div>
      <ul style={{ margin: 0, padding: '20px 0 0', borderTop: `1px solid ${C.line}`, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
        {items.map((it) => (
          <li key={it} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 15 }}>
            <Check size={18} strokeWidth={2} color={C.ink} aria-hidden style={{ flex: 'none', marginTop: 2 }} />
            <span>{it}</span>
          </li>
        ))}
      </ul>
      <a href={href} style={featured ? bigGreen : bigWhite}>
        {cta}
      </a>
    </article>
  )
}

function LeadForm() {
  const { t } = useTranslation()
  const [state, setState] = useState<'idle' | 'busy' | 'ok' | 'fail'>('idle')

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const get = (k: string) => String(form.get(k) ?? '').trim()
    setState('busy')
    try {
      const turnstileToken = await getTurnstileToken(import.meta.env.VITE_TURNSTILE_SITE_KEY ?? '')
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          hospitalName: get('hospital'),
          contactName: get('name'),
          phone: get('phone') || undefined,
          message: get('message') || undefined,
          turnstileToken,
        }),
      })
      setState(res.ok ? 'ok' : 'fail')
    } catch {
      setState('fail')
    }
  }

  if (state === 'ok')
    return (
      <div style={{ flex: '1.4 1 480px', minWidth: 0, background: C.white, border: `1px solid ${C.line}`, borderRadius: 24, padding: 32, display: 'flex', gap: 12, alignItems: 'center', boxSizing: 'border-box' }}>
        <CheckCircle2 size={28} color={C.ink} strokeWidth={2} aria-hidden style={{ flex: 'none' }} />
        <span role="status" style={{ fontSize: 17, fontWeight: 600 }}>{t('w.lead.ok')}</span>
      </div>
    )

  const label: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 8, fontSize: 15, fontWeight: 600 }
  return (
    <form onSubmit={(e) => void submit(e)} style={{ flex: '1.4 1 480px', minWidth: 0, background: C.white, border: `1px solid ${C.line}`, borderRadius: 24, padding: 'clamp(20px, 4vw, 32px)', display: 'flex', flexDirection: 'column', gap: 16, boxSizing: 'border-box' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 16 }}>
        <label style={label}>
          {t('w.lead.hospital')}
          <input name="hospital" required minLength={2} maxLength={120} placeholder={t('w.lead.hospitalPh')} style={input} />
        </label>
        <label style={label}>
          {t('w.lead.name')}
          <input name="name" required minLength={2} maxLength={80} autoComplete="name" placeholder={t('w.lead.namePh')} style={input} />
        </label>
      </div>
      <label style={label}>
        {t('w.lead.phone')}
        <input name="phone" type="tel" required maxLength={30} autoComplete="tel" placeholder="+998 __ ___ __ __" style={input} />
      </label>
      <label style={label}>
        {t('w.lead.message')}
        <textarea name="message" rows={3} maxLength={1000} placeholder={t('w.lead.messagePh')} style={{ ...input, height: 'auto', padding: '14px 16px', resize: 'vertical' }} />
      </label>
      {state === 'fail' && (
        <span role="alert" style={{ fontSize: 15, fontWeight: 600, color: C.crit }}>
          {t('w.lead.fail')}
        </span>
      )}
      <button type="submit" disabled={state === 'busy'} style={{ ...bigGreen, opacity: state === 'busy' ? 0.7 : 1 }}>
        {t('w.lead.submit')}
      </button>
    </form>
  )
}

export default function Landing() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const visits = useMemo(() => recentVisits(), [])

  const protection = [
    { icon: ShieldCheck, title: t('w.prot.a'), text: t('w.prot.ab') },
    { icon: MapPin, title: t('w.prot.b'), text: t('w.prot.bb') },
    { icon: Camera, title: t('w.prot.c'), text: t('w.prot.cb') },
    { icon: Lock, title: t('w.prot.d'), text: t('w.prot.db') },
  ]

  const liveQr = [
    { icon: CameraOff, title: t('w.live.a'), text: t('w.live.ab') },
    { icon: BadgeCheck, title: t('w.live.b'), text: t('w.live.bb') },
    { icon: WifiOff, title: t('w.live.c'), text: t('w.live.cb') },
  ]

  return (
    <>
      <section className="hero-screen">
        <div className="hero-copy">
          <h1 className="rise" style={{ margin: 0, fontWeight: 800, fontSize: 'clamp(44px, 6.4vw, 76px)', lineHeight: 1.02, letterSpacing: '-0.045em' }}>{t('w.hero.title')}</h1>
          <p className="rise" style={{ margin: 0, fontSize: 19, lineHeight: 1.55, maxWidth: 560, color: C.muted, textWrap: 'pretty', ['--d' as string]: '80ms' }}>{t('w.hero.lead')}</p>
          <div className="rise" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', ['--d' as string]: '160ms' }}>
            <Link to="/hospitals" style={bigGreen}><Search size={18} strokeWidth={2} aria-hidden />{t('w.nav.find')}</Link>
            <a href="#request" style={bigWhite}><Building2 size={18} strokeWidth={2} aria-hidden />{t('w.nav.connect')}</a>
          </div>
        </div>
        <div className="hero-visual hero-stage">
          <div className="hero-laptop">
            <Laptop />
          </div>
          <div className="hero-phone-slot">
            <Phone />
          </div>
        </div>
      </section>

      <div className="place-marquee" aria-label={t('w.list.title')}>
        <div className="place-track">
          {[...demoPlaces, ...demoPlaces].map((p, i) => (
            <Link key={`${p.slug}-${i}`} to={`/h/${p.slug}`} className="place-chip">
              <img src={p.photo} alt="" />
              <span>{p.name}</span>
              <span style={{ fontWeight: 500, color: C.muted }}>{(p.trust / 10).toFixed(1)}</span>
            </Link>
          ))}
        </div>
      </div>

      <section className="reveal contrast-grid" aria-label={t('w.contrast.title')}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={h2}>{t('w.contrast.title')}</h2>
          <p style={lead}>{t('w.contrast.lead')}</p>
        </div>
        <div className="contrast-pair">
          <article className="contrast-card">
            <img src="/places/shoreline-house.jpg" alt="" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '16px 18px 18px' }}>
              <span style={{ alignSelf: 'flex-start', height: 24, padding: '0 10px', borderRadius: 999, background: C.green, color: C.onGreen, fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center' }}>{t('w.contrast.ad')}</span>
              <span style={{ fontSize: 16, fontWeight: 650 }}>{t('w.contrast.adLine')}</span>
            </div>
          </article>
          <article className="contrast-card today">
            <img src="/places/shoreline-house.jpg" alt="" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '16px 18px 18px' }}>
              <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)' }}>{t('w.contrast.today')}</span>
              <span style={{ fontSize: 48, fontWeight: 300, lineHeight: 0.95, fontVariantNumeric: 'tabular-nums' }}>62%</span>
              <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.78)' }}>{t('w.hero.gapLabel')}</span>
              <span style={{ fontSize: 15, fontWeight: 600 }}>{t('w.contrast.closed')}</span>
            </div>
          </article>
        </div>
      </section>

      <section className="reveal" aria-label={t('w.list.title')} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16, flexWrap: 'wrap' }}>
          <h2 style={{ margin: 0, fontSize: 28, fontWeight: 600 }}>{t('w.list.title')}</h2>
          <Link to="/hospitals" style={{ fontSize: 15, fontWeight: 600, color: C.ink }}>{t('w.nav.find')}</Link>
        </div>
        <div className="place-rail">
          {demoPlaces.map((p) => (
            <Link key={p.slug} to={`/h/${p.slug}`} className="place-card">
              <img src={p.photo} alt="" />
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '4px 14px 14px' }}>
                <span style={{ fontSize: 16, fontWeight: 700 }}>{p.name}</span>
                <span style={{ fontSize: 14, color: C.muted }}>{p.district} · Trust {(p.trust / 10).toFixed(1)}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <StickySteps />

      <section id="protection" className="reveal" style={{ display: 'flex', flexWrap: 'wrap', gap: '32px 64px', alignItems: 'flex-start', scrollMarginTop: 96 }}>
        <div style={{ flex: '1 1 360px', minWidth: 0 }}>
          <Head title={t('w.prot.title')} text={t('w.prot.lead')} />
        </div>
        <div style={{ flex: '1.4 1 480px', minWidth: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', columnGap: 32 }}>
          {protection.map(({ icon: Icon, title, text }) => (
            <div key={title} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '20px 0', borderTop: `1px solid ${C.line}` }}>
              <Icon size={24} strokeWidth={1.75} color={C.ink} aria-hidden />
              <span style={{ fontSize: 17, fontWeight: 600 }}>{title}</span>
              <span style={{ fontSize: 15, color: C.muted, textWrap: 'pretty' }}>{text}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="live-qr" className="reveal" style={{ display: 'flex', flexWrap: 'wrap', gap: '40px 72px', alignItems: 'center', scrollMarginTop: 96 }}>
        <div style={{ flex: '1 1 380px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 28 }}>
          <Head title={t('w.live.title')} text={t('w.live.lead')} />
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column' }}>
            {liveQr.map(({ icon: Icon, title, text }) => (
              <li key={title} style={{ display: 'flex', gap: 16, alignItems: 'flex-start', padding: '18px 0', borderTop: `1px solid ${C.line}` }}>
                <Icon size={24} strokeWidth={1.75} color={C.ink} aria-hidden style={{ flex: 'none', marginTop: 2 }} />
                <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontSize: 17, fontWeight: 600 }}>{title}</span>
                  <span style={{ fontSize: 15, color: C.muted, textWrap: 'pretty' }}>{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="product-shot" style={{ ...shot, flex: '1 1 320px', minWidth: 0, display: 'flex', justifyContent: 'center' }}>
          <LiveQrPlate />
        </div>
      </section>

      <section id="pricing" className="reveal" style={{ display: 'flex', flexDirection: 'column', gap: 40, scrollMarginTop: 96 }}>
        <Head title={t('w.price.title')} text={t('w.price.lead')} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: 20, alignItems: 'stretch' }}>
          <Plan name={t('w.price.trial')} price={t('w.price.free')} unit={t('w.price.days')} items={[t('w.price.t1'), t('w.price.t2'), t('w.price.t3')]} cta={t('w.nav.find')} href="/hospitals" />
          <Plan featured badge={t('w.price.recommended')} name={t('w.price.hospital')} price="350 000" unit={t('w.price.perMonth')} items={[t('w.price.h1'), t('w.price.h2'), t('w.price.h3'), t('w.price.h4')]} cta={t('w.nav.connect')} href="#request" />
          <Plan name={t('w.price.pro')} price={t('w.price.onRequest')} items={[t('w.price.p1'), t('w.price.p2'), t('w.price.p3'), t('w.price.p4')]} cta={t('w.price.contact')} href="#request" />
        </div>
      </section>

      <section id="story" className="reveal" style={{ display: 'flex', flexWrap: 'wrap', gap: '32px 64px', alignItems: 'flex-start', scrollMarginTop: 96 }}>
        <div style={{ flex: '1 1 360px', minWidth: 0 }}>
          <Head title={t('w.story.title')} text={t('w.story.lead')} />
        </div>
        <div style={{ flex: '1.4 1 480px', minWidth: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', columnGap: 32 }}>
          {([
            [BadgeCheck, t('w.story.trust'), t('w.story.trustb')],
            [Sparkles, t('w.story.gap'), t('w.story.gapb')],
            [MapPin, t('w.story.ai'), t('w.story.aib')],
            [Sun, t('w.story.now'), t('w.story.nowb')],
          ] as const).map(([Icon, title, text]) => (
            <div key={title} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '20px 0', borderTop: `1px solid ${C.line}` }}>
              <Icon size={24} strokeWidth={1.75} color={C.ink} aria-hidden />
              <span style={{ fontSize: 17, fontWeight: 600 }}>{title}</span>
              <span style={{ fontSize: 15, color: C.muted, textWrap: 'pretty' }}>{text}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="request" className="reveal" style={{ display: 'flex', flexWrap: 'wrap', gap: '32px 64px', alignItems: 'flex-start', scrollMarginTop: 96 }}>
        <div style={{ flex: '1 1 360px', minWidth: 0 }}>
          <Head title={t('w.lead.title')} text={t('w.lead.lead')} />
          <a href={`mailto:${CONTACT_EMAIL}`} style={{ marginTop: 16, display: 'inline-block', fontSize: 17, fontWeight: 600, color: C.ink }}>
            {CONTACT_EMAIL}
          </a>
        </div>
        <LeadForm />
      </section>

      {visits.length > 0 && (
        <section id="visits" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>{t('w.visits.title')}</h2>
          <span style={{ fontSize: 15, color: C.muted }}>{t('w.visits.lead')}</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {visits.map((v) => (
              <Link key={v.token} to={`/q/${v.token}`} style={{ minHeight: 48, padding: '8px 18px', borderRadius: 999, background: C.white, border: `1px solid ${C.line}`, color: C.ink, fontSize: 15, fontWeight: 600, display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
                {localizeLabel(v.label)}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="reveal" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 20, padding: '72px 24px', borderRadius: 32, background: '#051F44', color: '#fff' }}>
        <h2 style={{ margin: 0, maxWidth: 720, fontWeight: 800, fontSize: 'clamp(36px, 5vw, 64px)', lineHeight: 1.02, letterSpacing: '-0.04em' }}>{t('w.hero.title')}</h2>
        <p style={{ margin: 0, maxWidth: 520, fontSize: 18, lineHeight: 1.5, color: 'rgba(255,255,255,0.76)' }}>{t('w.hero.lead')}</p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link to="/hospitals" style={bigGreen}><Search size={18} strokeWidth={2} aria-hidden />{t('w.nav.find')}</Link>
          <a href="#request" style={{ ...bigWhite, background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}><Building2 size={18} strokeWidth={2} aria-hidden />{t('w.nav.connect')}</a>
        </div>
      </section>

      <section id="find" className="reveal" style={{ display: 'flex', flexWrap: 'wrap', gap: '24px 64px', alignItems: 'center', padding: '40px 0', borderTop: `1px solid ${C.line}`, borderBottom: `1px solid ${C.line}` }}>
        <div style={{ flex: '1 1 360px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <h2 style={{ margin: 0, fontSize: 28, fontWeight: 600, lineHeight: 1.2 }}>{t('w.find.title')}</h2>
          <p style={lead}>{t('w.find.lead')}</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const q = String(new FormData(e.currentTarget).get('q') ?? '').trim()
            navigate(q ? `/hospitals?q=${encodeURIComponent(q)}` : '/hospitals')
          }}
          style={{ flex: '1 1 280px', minWidth: 0, height: 52, borderRadius: 999, border: `1px solid ${C.line}`, background: C.white, display: 'flex', alignItems: 'center', gap: 8, padding: '0 6px 0 20px', boxSizing: 'border-box' }}
        >
          <Search size={20} strokeWidth={1.75} color={C.muted} aria-hidden />
          <input name="q" type="search" aria-label={t('w.find.placeholder')} placeholder={t('w.find.placeholder')} style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', fontFamily: 'inherit', fontSize: 17, color: C.ink }} />
          <button type="submit" style={{ ...bigGreen, height: 40, padding: '0 18px' }}>
            {t('w.find.submit')}
          </button>
        </form>
      </section>
    </>
  )
}
