import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Printer } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Select } from '@/components/Select'
import { localizeName } from '@/lib/localize'
import { getSupabase } from '@/lib/supabase'
import { Poster, POSTER_H, POSTER_W } from '@/features/admin/Poster'
import { POSTER_COPY, POSTER_TEMPLATES, qrUrl, templateForPlace, type PosterLang, type PosterTemplate } from '@/features/admin/posters'
import type { Directory } from '@/features/admin/useDirectory'
import { C, glass, greenButton, pillButton } from '@/features/admin/ui'

type QrRow = { token: string; kind: 'place' | 'staff'; place_id: string | null; staff_id: string | null; active: boolean }

export function Posters({ hospitalId, dir, demoCodes }: { hospitalId: string; dir: Directory; demoCodes?: QrRow[] }) {
  const { t, i18n } = useTranslation()
  const [codes, setCodes] = useState<QrRow[]>(demoCodes ?? [])
  const [lang, setLang] = useState<PosterLang>(i18n.language as PosterLang)
  const [template, setTemplate] = useState<PosterTemplate>('ward')
  const [dept, setDept] = useState('')
  const [target, setTarget] = useState('')
  const [dataUrl, setDataUrl] = useState<string | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    document.body.dataset.print = 'poster'
    return () => {
      delete document.body.dataset.print
    }
  }, [])

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1, (e?.contentRect.width ?? POSTER_W) / POSTER_W)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    void getSupabase()
      .from('qr_codes')
      .select('token, kind, place_id, staff_id, active')
      .eq('active', true)
      .then(({ data }) => data && setCodes(data as QrRow[]))
  }, [hospitalId])

  const depts = useMemo(() => [...dir.departments.values()].sort((a, b) => a.name.localeCompare(b.name)), [dir.departments])
  useEffect(() => {
    if (!dept && depts[0]) setDept(depts[0].id)
  }, [dept, depts])

  const isDoctor = template === 'doctor'
  const places = useMemo(() => [...dir.places.values()].filter((p) => p.department_id === dept), [dir.places, dept])
  const doctors = useMemo(() => [...dir.staff.values()].filter((s) => !dept || s.department_id === dept), [dir.staff, dept])

  const options = isDoctor ? doctors.map((s) => ({ id: s.id, label: s.full_name })) : places.map((p) => ({ id: p.id, label: p.name }))
  useEffect(() => {
    if (!options.some((o) => o.id === target)) setTarget(options[0]?.id ?? '')
  }, [options, target])

  const token = codes.find((c) => (isDoctor ? c.kind === 'staff' && c.staff_id === target : c.kind === 'place' && c.place_id === target))?.token
  const url = token ? qrUrl(window.location.origin, token) : null

  useEffect(() => {
    let active = true
    setDataUrl(null)
    if (!url) return

    void import('qrcode').then(({ default: QR }) =>
      QR.toDataURL(url, { margin: 2, width: 720, errorCorrectionLevel: 'M', color: { dark: '#051F44', light: '#FFFFFF' } }).then((d) => active && setDataUrl(d)),
    )
    return () => {
      active = false
    }
  }, [url])

  const place = dir.places.get(target)
  const staff = dir.staff.get(target)
  // The poster has its own language, so its names come from the stored (Uzbek) text, not from the interface language.
  const dep = dir.departments.get(dept)
  const deptName = localizeName(dep?.rawName ?? dep?.name, lang)
  const placeLabel = isDoctor ? deptName : [deptName, localizeName(place?.rawName ?? place?.name, lang)].filter(Boolean).join(' · ')
  const person = isDoctor && staff ? { name: staff.full_name, role: localizeName(staff.rawPosition ?? staff.position, lang) } : null
  const select = (value: string, onChange: (v: string) => void, opts: { id: string; label: string }[], label: string) => (
    <Select
      value={value}
      label={label}
      fullWidth
      onChange={onChange}
      options={opts.map((o) => ({ value: o.id, label: o.label }))}
      style={{ ...pillButton, height: 48, padding: '0 14px 0 18px', justifyContent: 'space-between', width: '100%' }}
    >
      {({ open, selected }) => (
        <>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selected?.label ?? label}</span>
          <ChevronDown size={16} strokeWidth={2} aria-hidden className="sel-chevron" data-open={open} />
        </>
      )}
    </Select>
  )

  const printRoot = typeof document === 'undefined' ? null : document.getElementById('print-root')
  const copy = POSTER_COPY[lang]
  const sectionTitle: CSSProperties = { margin: 0, fontSize: 17, fontWeight: 600 }
  const poster = <Poster lang={lang} template={template} place={placeLabel} person={person} qr={dataUrl} link={url} />

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="no-print" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <h1 style={{ margin: 0, fontSize: 40, fontWeight: 300, lineHeight: 1.15 }}>{t('a.qr.title')}</h1>
        <span style={{ fontSize: 15, color: C.muted, maxWidth: 720 }}>{t('a.qr.lead')}</span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' }}>
        <div className="no-print" style={{ flex: '1 1 380px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 24 }}>
          <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={sectionTitle}>{t('a.qr.step1')}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(170px, 100%), 1fr))', gap: 8 }}>
              {POSTER_TEMPLATES.map((tpl) => (
                <button
                  key={tpl}
                  type="button"
                  aria-pressed={template === tpl}
                  onClick={() => setTemplate(tpl)}
                  style={{ ...glass, padding: '12px 14px', borderRadius: 16, textAlign: 'left', fontFamily: 'inherit', color: C.ink, cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 2, border: template === tpl ? `2px solid ${C.green}` : '1px solid var(--a-glass-border)', background: template === tpl ? C.greenLight : 'var(--a-glass)' }}
                >
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{copy.names[tpl]}</span>
                  <span style={{ fontSize: 13, color: C.muted }}>{copy.questions[tpl]}</span>
                </button>
              ))}
            </div>
          </section>

          <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={sectionTitle}>{t('a.qr.step2')}</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              {(['uz', 'ru', 'en'] as const).map((l) => (
                <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} style={{ ...pillButton, height: 48, flex: 1, justifyContent: 'center', background: lang === l ? C.green : C.white, color: lang === l ? C.onGreen : C.ink, border: lang === l ? 'none' : `1px solid ${C.line}`, textTransform: 'uppercase' }}>
                  {l}
                </button>
              ))}
            </div>
          </section>

          <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={sectionTitle}>{t('a.qr.step3')}</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {select(dept, setDept, depts.map((d) => ({ id: d.id, label: d.name })), t('a.qr.dept'))}
              {options.length > 0 ? select(target, (v) => { setTarget(v); const p = dir.places.get(v); if (!isDoctor && p) setTemplate(templateForPlace(p.template)) }, options, isDoctor ? t('a.qr.doctorPick') : t('a.qr.place')) : <span style={{ alignSelf: 'center', color: C.muted }}>{t('a.qr.empty')}</span>}
            </div>
          </section>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button type="button" onClick={() => window.print()} disabled={!dataUrl} style={{ ...greenButton, height: 52, fontSize: 17, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: dataUrl ? 1 : 0.6 }}>
              <Printer size={20} aria-hidden />
              {t('a.qr.print')}
            </button>
            <span style={{ fontSize: 13, color: C.muted }}>{t('a.qr.size')} · {t('a.qr.hint')}</span>
          </div>
        </div>

        <div style={{ flex: '1 1 420px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
          <span className="no-print" style={{ fontSize: 15, fontWeight: 600, color: C.muted, width: '100%', maxWidth: POSTER_W, textAlign: 'left' }}>
            {t('a.qr.live')}
          </span>
          <div ref={box} style={{ width: '100%', maxWidth: POSTER_W, height: POSTER_H * scale, position: 'relative' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, transform: `scale(${scale})`, transformOrigin: 'top left', boxShadow: '0 1px 3px rgba(30,42,34,0.12), 0 12px 32px rgba(30,42,34,0.14)' }}>
              {poster}
            </div>
          </div>
          {printRoot && createPortal(poster, printRoot)}
        </div>
      </div>
    </div>
  )
}
