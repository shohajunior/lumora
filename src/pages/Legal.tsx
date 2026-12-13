import { useEffect } from 'react'
import { Scale } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useParams } from 'react-router'
import { C, glass } from '@/features/admin/ui'
import { CONTACT_EMAIL, contactLine, LEGAL_UPDATED, type LegalLang } from '@/legal/config'
import { LEGAL, LEGAL_KINDS, type LegalKind } from '@/legal/content'

const isKind = (v: string | undefined): v is LegalKind => LEGAL_KINDS.includes(v as LegalKind)

const MONTHS_UZ = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']

export default function Legal() {
  const { t, i18n } = useTranslation()
  const { doc } = useParams()
  const lang = (['uz', 'ru', 'en'].includes(i18n.language) ? i18n.language : 'uz') as LegalLang

  useEffect(() => {
    if (isKind(doc)) document.title = `${LEGAL[lang][doc].title} · Sayro`
  }, [doc, lang])

  if (!isKind(doc)) return <Navigate to="/legal/privacy" replace />
  const d = LEGAL[lang][doc]
  const date = new Date(LEGAL_UPDATED)
  const updated = lang === 'uz'
    ? `${date.getDate()} ${MONTHS_UZ[date.getMonth()]} ${date.getFullYear()}`
    : date.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <article style={{ display: 'flex', flexDirection: 'column', gap: 28, maxWidth: 860 }}>
      <div role="tablist" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {LEGAL_KINDS.map((k) => (
          <Link
            key={k}
            to={`/legal/${k}`}
            role="tab"
            aria-selected={k === doc}
            style={{ height: 40, padding: '0 16px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', fontSize: 15, fontWeight: 600, textDecoration: 'none', background: k === doc ? C.green : C.white, color: k === doc ? C.onGreen : C.ink, border: k === doc ? 'none' : `1px solid ${C.line}` }}
          >
            {LEGAL[lang][k].title}
          </Link>
        ))}
      </div>

      <header style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h1 style={{ margin: 0, fontSize: 'clamp(30px, 5vw, 44px)', fontWeight: 300, lineHeight: 1.15 }}>{d.title}</h1>
        <span style={{ fontSize: 14, color: C.muted }}>
          {t('w.legal.updated')}: {updated}
        </span>
        <p style={{ margin: 0, fontSize: 18, color: C.ink, textWrap: 'pretty' }}>{d.lead}</p>
      </header>

      <nav aria-label={t('w.legal.contents')} style={{ ...glass, padding: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t('w.legal.contents')}</span>
        {d.sections.map((s, i) => (
          <a key={i} href={`#s${i + 1}`} style={{ fontSize: 15, color: C.ink, textDecoration: 'none', padding: '4px 0' }}>
            {s.h}
          </a>
        ))}
      </nav>

      {d.sections.map((s, i) => (
        <section key={i} id={`s${i + 1}`} style={{ display: 'flex', flexDirection: 'column', gap: 10, scrollMarginTop: 24 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600, lineHeight: 1.3 }}>{s.h}</h2>
          {s.p.map((text, j) => (
            <p key={j} style={{ margin: 0, fontSize: 16, lineHeight: 1.65, textWrap: 'pretty' }}>
              {text}
            </p>
          ))}
        </section>
      ))}

      <footer style={{ ...glass, padding: 20, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <Scale size={22} strokeWidth={1.75} color={C.ink} aria-hidden style={{ flex: 'none', marginTop: 2 }} />
        <span style={{ fontSize: 15 }}>
          {CONTACT_EMAIL ? (
            <>
              {contactLine(lang).split(CONTACT_EMAIL)[0]}
              <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: C.ink, fontWeight: 600 }}>
                {CONTACT_EMAIL}
              </a>
            </>
          ) : (
            contactLine(lang)
          )}
        </span>
      </footer>
    </article>
  )
}
