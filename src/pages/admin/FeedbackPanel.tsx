import { useEffect, useState, type CSSProperties } from 'react'
import { ChevronRight, Clock, ClipboardList, Info, MapPin, Star, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Lang } from '@/i18n/detect'
import { titleOf } from '@/lib/analysisTitle'
import { getSupabase } from '@/lib/supabase'
import { requestDraft } from '@/features/admin/adminApi'
import type { FeedRow } from '@/features/admin/feed'
import { whereLabel, type Directory } from '@/features/admin/useDirectory'
import { C, CategoryChip, ToneChip, greenButton, iconButton, toneOf } from '@/features/admin/ui'

const DRAFT: Record<Lang, string> = {
  uz: 'Assalomu alaykum. Fikringiz uchun rahmat. Xabaringizni koʻrib chiqyapmiz va kerakli choralarni koʻramiz. Natijasini shu yerda yozamiz.',
  ru: 'Здравствуйте. Спасибо за ваш отзыв. Мы разбираемся в ситуации и примем необходимые меры. Результат напишем здесь.',
  en: 'Hello. Thank you for your feedback. We are looking into it and will take the necessary steps. We will post the result here.',
}

const STATUSES = ['new', 'in_progress', 'resolved'] as const

type Reply = { id: string; text: string; created_at: string }

const h3: CSSProperties = { margin: 0, fontSize: 15, fontWeight: 600, color: C.muted }

function draftLang(row: FeedRow, fallback: Lang): Lang {
  const l = row.analysis.language
  return l === 'uz' || l === 'ru' || l === 'en' ? l : fallback
}

function steps(text: string): string[] {
  return text
    .split(/\n+|(?<=[.!?])\s+(?=[\p{Lu}\d])/u)
    .map((s) => s.replace(/^(?:[-•]|\d+[.)](?!\S))\s*/, '').trim())
    .filter(Boolean)
    .slice(0, 5)
}

export function FeedbackPanel({ row, dir, onClose }: { row: FeedRow; dir: Directory; onClose: () => void }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const a = row.analysis
  const [replies, setReplies] = useState<Reply[]>([])
  const [status, setStatus] = useState(row.status)
  const [text, setText] = useState('')
  const [drafting, setDrafting] = useState(true)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)
  const [done, setDone] = useState<Set<number>>(new Set())

  useEffect(() => setStatus(row.status), [row.status])

  useEffect(() => {
    const supabase = getSupabase()
    let active = true
    void supabase
      .from('replies')
      .select('id, text, created_at')
      .eq('feedback_id', row.id)
      .order('created_at')
      .then(({ data }) => active && setReplies((data ?? []) as Reply[]))
    return () => {
      active = false
    }
  }, [row.id])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const loadDraft = async () => {
    setDrafting(true)
    const l = draftLang(row, lang)
    try {
      setText((await requestDraft(row.id, l)).reply)
    } catch {
      setText(DRAFT[l])
    } finally {
      setDrafting(false)
    }
  }

  useEffect(() => {
    void loadDraft()
  }, [row.id])

  const changeStatus = async (next: FeedRow['status']) => {
    if (next === status) return
    const prev = status
    setStatus(next)
    const { error } = await getSupabase().from('feedback').update({ status: next }).eq('id', row.id)
    if (error) {
      setStatus(prev)
      setNote({ ok: false, text: t('a.panel.failed') })
    }
  }

  const send = async () => {
    const body = text.trim()
    if (!body || busy) return
    setBusy(true)
    setNote(null)
    const supabase = getSupabase()
    const { data: user } = await supabase.auth.getUser()
    const { data, error } = await supabase
      .from('replies')
      .insert({ feedback_id: row.id, author_id: user.user?.id, text: body.slice(0, 2000) })
      .select('id, text, created_at')
      .single()
    setBusy(false)
    if (error || !data) return setNote({ ok: false, text: t('a.panel.failed') })
    setReplies((r) => [...r, data as Reply])
    setNote({ ok: true, text: t('a.panel.sent') })
    if (status === 'new') void changeStatus('in_progress')
  }

  const created = new Date(row.created_at)
  const sameDay = created.toDateString() === new Date().toDateString()
  const when = `${sameDay ? '' : created.toLocaleDateString(lang === 'en' ? 'en-GB' : lang === 'ru' ? 'ru-RU' : 'uz-UZ', { day: 'numeric', month: 'short' }) + ', '}${created.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`
  const todo = steps(a.recommended_action)
  const reasons = a.credibility_reasons.filter(Boolean).join(' · ')

  return (
    <aside
      aria-label={t('a.panel.label')}
      className="admin-panel"
      style={{ flex: '0 0 480px', maxWidth: '100%', boxSizing: 'border-box', background: C.white, borderRadius: 24, boxShadow: 'var(--a-shadow-lg)', padding: 24, display: 'flex', flexDirection: 'column', gap: 20, alignSelf: 'flex-start' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <ToneChip tone={toneOf(row)} />
          <CategoryChip category={a.category} />
        </div>
        <button type="button" aria-label={t('a.panel.close')} onClick={onClose} style={iconButton}>
          <X size={18} strokeWidth={2} aria-hidden />
        </button>
      </div>
      <h2 style={{ margin: 0, fontSize: 24, fontWeight: 600, lineHeight: 1.3 }}>{titleOf(a, lang)}</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 15 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MapPin size={18} strokeWidth={1.75} color={C.muted} aria-hidden />
          {whereLabel(dir, row) || '—'}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontVariantNumeric: 'tabular-nums' }}>
          <Clock size={18} strokeWidth={1.75} color={C.muted} aria-hidden />
          {[when, a.when_text ? t('a.panel.when', { when: a.when_text }) : null].filter(Boolean).join(' · ')}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Star size={18} strokeWidth={1.75} color={C.muted} aria-hidden />
          {t('a.panel.patientRating', { r: t(`a.rating.${row.rating}`) })}
        </span>
      </div>

      {row.quarantined && (
        <div style={{ padding: 16, borderRadius: 16, border: `1px solid ${C.muted}`, fontSize: 15 }}>{t('a.panel.quarantine', { reason: row.quarantine_reason ?? '—' })}</div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 16, borderRadius: 16, background: C.mist }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>{t('a.feed.trustFull')}</span>
          <span style={{ fontSize: 20, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{a.credibility} / 100</span>
        </div>
        <span style={{ height: 8, borderRadius: 999, background: C.line, overflow: 'hidden', display: 'block' }}>
          <span style={{ display: 'block', width: `${a.credibility}%`, height: '100%', background: a.credibility < 50 ? '#8A958C' : C.greenMid }} />
        </span>
        {(reasons || a.credibility < 50) && <span style={{ fontSize: 14, color: C.muted }}>{reasons || t('a.panel.lowTrust')}</span>}
      </div>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <h3 style={h3}>{t('a.panel.summary')}</h3>
        <p style={{ margin: 0, fontSize: 17 }}>{a.translations[lang] ?? a.summary}</p>
      </section>

      {todo.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 16, borderRadius: 16, background: C.honeyLight }}>
          <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
            <ClipboardList size={20} strokeWidth={1.75} aria-hidden />
            {t('a.panel.todo')}
          </h3>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 15 }}>
            {todo.map((s, i) => (
              <li key={i}>
                <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={done.has(i)}
                    onChange={() => setDone((d) => { const n = new Set(d); if (n.has(i)) n.delete(i); else n.add(i); return n })}
                    style={{ flex: 'none', width: 20, height: 20, marginTop: 2, accentColor: C.green }}
                  />
                  <span style={{ textDecoration: done.has(i) ? 'line-through' : undefined, color: done.has(i) ? C.muted : C.ink }}>{s}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h3 style={h3}>{t('a.panel.status')}</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {STATUSES.map((s, i) => (
            <span key={s} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              {i > 0 && <ChevronRight size={16} strokeWidth={2} color={C.muted} aria-hidden />}
              <button
                type="button"
                aria-pressed={status === s}
                onClick={() => void changeStatus(s)}
                style={{
                  height: 40,
                  padding: '0 16px',
                  borderRadius: 999,
                  background: status === s ? C.greenLight : C.white,
                  border: status === s ? `2px solid ${C.green}` : `1px solid ${C.line}`,
                  fontFamily: 'inherit',
                  fontSize: 15,
                  fontWeight: 600,
                  color: C.ink,
                  cursor: 'pointer',
                }}
              >
                {t(`a.status.${s}`)}
              </button>
            </span>
          ))}
        </div>
      </section>

      {replies.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={h3}>{t('a.panel.sentAt')}</h3>
          {replies.map((r) => (
            <div key={r.id} style={{ padding: '12px 16px', borderRadius: 16, background: C.greenLight, fontSize: 15, whiteSpace: 'pre-wrap' }}>
              {r.text}
            </div>
          ))}
        </section>
      )}

      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <label htmlFor="reply" style={{ fontSize: 15, fontWeight: 600, color: C.muted }}>
          {t('a.panel.reply')}
        </label>
        <textarea
          id="reply"
          rows={5}
          maxLength={2000}
          value={drafting ? '' : text}
          placeholder={drafting ? t('a.panel.drafting') : undefined}
          readOnly={drafting}
          onChange={(e) => setText(e.target.value)}
          style={{ borderRadius: 14, border: `1px solid ${C.line}`, padding: '12px 14px', fontFamily: 'inherit', fontSize: 15, lineHeight: 1.5, color: C.ink, resize: 'vertical' }}
        />
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: C.muted }}>
          <Info size={16} strokeWidth={1.75} aria-hidden style={{ flex: 'none' }} />
          {t('a.panel.replyHint')}
        </span>
        {note && (
          <span role="status" style={{ fontSize: 14, fontWeight: 600, color: note.ok ? C.green : C.crit }}>
            {note.text}
          </span>
        )}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button
            type="button"
            disabled={drafting}
            onClick={() => void loadDraft()}
            style={{ height: 40, padding: '0 20px', borderRadius: 999, border: 'none', background: 'transparent', color: C.ink, fontFamily: 'inherit', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}
          >
            {t('a.panel.refreshDraft')}
          </button>
          <button type="button" disabled={busy || drafting || !text.trim()} onClick={() => void send()} style={{ ...greenButton, opacity: busy || drafting || !text.trim() ? 0.6 : 1 }}>
            {t('a.panel.send')}
          </button>
        </div>
      </section>
    </aside>
  )
}
