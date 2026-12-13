import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { LogOut, Moon, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Lang } from '@/i18n/detect'
import { localizeName } from '@/lib/localize'
import { getSupabase } from '@/lib/supabase'
import { sendReply } from '@/features/admin/adminApi'
import type { Theme } from '@/features/admin/theme'
import type { Profile } from '@/features/admin/useStaff'
import { C, CategoryChip, Empty, FONT, GRADIENT, ToneChip, glass, greenButton, iconButton, pillButton, type Tone } from '@/features/admin/ui'
import { AdminLang } from './AdminShell'

type Item = { id: string | null; rating: number; category: string; summary: Record<Lang, string> | null; status: 'new' | 'in_progress' | 'resolved'; day: string; replied: boolean }
type Me = { full_name: string; position: string }
type Digest = { id: string; created_at: string; payload: { total: number; positive: number; negative: number; topCategory: string | null } }

const num: CSSProperties = { fontVariantNumeric: 'tabular-nums' }

const toneOfRating = (r: number): Tone => (r >= 4 ? 'positive' : r === 3 ? 'neutral' : 'negative')

export function DoctorCabinet({ profile, theme, onTheme, onLogout }: { profile: Profile; theme: Theme; onTheme: () => void; onLogout: () => void }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const [items, setItems] = useState<Item[] | null>(null)
  const [me, setMe] = useState<Me | null>(null)
  const [digests, setDigests] = useState<Digest[]>([])
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [replyFailed, setReplyFailed] = useState(false)
  const [sent, setSent] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!profile.staff_id) return
    const supabase = getSupabase()
    let active = true
    void Promise.all([
      supabase.from('doctor_feedback').select('id, rating, category, summary, status, day, replied').order('day', { ascending: false }).limit(200),
      supabase.from('staff').select('full_name, position').eq('id', profile.staff_id).maybeSingle(),
      supabase.from('alerts').select('id, payload, created_at').eq('kind', 'doctor_digest').order('created_at', { ascending: false }).limit(5),
    ]).then(async ([f, s, d]) => {

      const legacy = f.error
        ? await supabase.from('doctor_feedback').select('rating, category, summary, status, day').order('day', { ascending: false }).limit(200)
        : null
      if (!active) return
      setItems(((legacy ? legacy.data?.map((x) => ({ ...x, id: null, replied: false })) : f.data) ?? []) as Item[])
      setMe((s.data ?? null) as Me | null)
      setDigests((d.data ?? []) as Digest[])
    })
    return () => {
      active = false
    }
  }, [profile.staff_id])

  const submitReply = async () => {
    const id = replyTo
    if (id === null || draft.trim().length < 2 || sending) return
    setSending(true)
    setReplyFailed(false)
    try {
      await sendReply(id, draft)
      setSent((s) => new Set(s).add(id))
      setReplyTo(null)
      setDraft('')
    } catch {
      setReplyFailed(true)
    } finally {
      setSending(false)
    }
  }

  const recent = useMemo(() => (items ?? []).filter((i) => Date.now() - new Date(i.day).getTime() < 31 * 86400_000), [items])
  const split = useMemo(() => {
    const n = recent.length || 1
    const count = (f: (i: Item) => boolean) => Math.round((recent.filter(f).length / n) * 100)
    return { positive: count((i) => i.rating >= 4), neutral: count((i) => i.rating === 3), negative: count((i) => i.rating <= 2) }
  }, [recent])
  const rating = useMemo(() => {
    const mine = items ?? []
    if (mine.length < 5) return { rating: null as number | null }
    return { rating: Math.round((mine.reduce((sum, i) => sum + i.rating, 0) / mine.length) * 10) / 10 }
  }, [items])
  const weekAgo = Date.now() - 7 * 86400_000

  return (
    <div data-theme={theme} style={{ minHeight: '100dvh', boxSizing: 'border-box', padding: 'clamp(8px, 2vw, 24px)', background: GRADIENT, fontFamily: FONT, color: C.ink, lineHeight: 1.5, fontSize: 15 }}>
      <div style={{ maxWidth: 880, margin: '0 auto', borderRadius: 36, background: 'var(--a-frame)', border: '1px solid var(--a-glass-border)', padding: '20px clamp(12px, 3vw, 28px) 32px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <header style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <img src="/logo-mark.png" alt="" width={32} height={32} style={{ width: 32, height: 32, objectFit: 'contain' }} />
          <div style={{ display: 'flex', flexDirection: 'column', flex: '1 1 200px', minWidth: 0 }}>
            <span style={{ fontSize: 17, fontWeight: 600 }}>{me ? t('a.doctorCab.sub', { name: me.full_name, position: localizeName(me.position) }) : 'Sayro'}</span>
          </div>
          <AdminLang />
          <button type="button" aria-label={t('a.nav.theme')} onClick={onTheme} style={iconButton}>
            {theme === 'dark' ? <Sun size={18} strokeWidth={1.75} aria-hidden /> : <Moon size={18} strokeWidth={1.75} aria-hidden />}
          </button>
          <button type="button" aria-label={t('a.nav.logout')} onClick={onLogout} style={iconButton}>
            <LogOut size={18} strokeWidth={1.75} aria-hidden />
          </button>
        </header>

        {!profile.staff_id && <Empty title={t('a.doctorCab.noProfile')} />}

        {profile.staff_id && (
          <>
            <section style={{ ...glass, padding: 'clamp(20px, 4vw, 32px)', display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: C.muted }}>{t('a.doctorCab.title')}</h1>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
                <span style={{ fontSize: rating?.rating == null ? 24 : 'clamp(64px, 12vw, 96px)', fontWeight: 300, lineHeight: 0.9, ...num }}>{rating?.rating == null ? t('a.doc.few') : rating.rating.toFixed(1)}</span>
                <span style={{ fontSize: 14, color: C.muted, paddingBottom: 6 }}>{t('a.doctorCab.reviewsN', { n: recent.length })}</span>
              </div>
              {rating?.rating == null && <span style={{ fontSize: 14, color: C.muted }}>{t('a.doctorCab.few')}</span>}
              <div style={{ display: 'flex', gap: 8 }}>
                {([['positive', split.positive, C.greenMid], ['neutral', split.neutral, C.honey], ['negative', split.negative, '#E07B39']] as const).map(([k, v, color]) => (
                  <div key={k} style={{ flex: `${Math.max(v, 8)} 1 0`, minWidth: 70, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span style={{ fontSize: 13, color: C.muted }}>{t(`a.doctorCab.${k}`)}</span>
                    <span style={{ height: 40, borderRadius: 999, background: color, color: '#1E2A22', fontWeight: 600, display: 'flex', alignItems: 'center', padding: '0 14px', ...num }}>{v}%</span>
                  </div>
                ))}
              </div>
            </section>

            {digests.length > 0 && (
              <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{t('a.doctorCab.digestTitle')}</h2>
                {digests.map((d) => (
                  <article key={d.id} style={{ ...glass, padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span style={{ fontSize: 13, color: C.muted }}>
                      {new Date(d.created_at).toLocaleDateString(lang === 'ru' ? 'ru-RU' : lang === 'en' ? 'en-GB' : 'uz-UZ', { day: 'numeric', month: 'long' })}
                    </span>
                    <span style={{ fontSize: 16, fontWeight: 600 }}>{t('a.doctorCab.digestText', d.payload)}</span>
                    {d.payload.topCategory && (
                      <span style={{ fontSize: 14, color: C.muted }}>
                        {t('a.doctorCab.digestTopic', { topic: t(`a.category.${d.payload.topCategory}`, { defaultValue: d.payload.topCategory }) })}
                      </span>
                    )}
                  </article>
                ))}
              </section>
            )}

            <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{t('a.doctorCab.about')}</h2>
              <span style={{ fontSize: 14, color: C.muted }}>{t('a.doctorCab.delayNote')}</span>
              <span style={{ fontSize: 14, color: C.muted, maxWidth: 640 }}>{t('a.doctorCab.aboutHint')}</span>
              {items === null && <div className="skeleton" style={{ ...glass, height: 100 }} />}
              {items !== null && items.length === 0 && <Empty title={t('a.doctorCab.empty')} />}
              {(items ?? []).slice(0, 40).map((i, idx) => (
                <article key={i.id ?? idx} style={{ ...glass, padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 13, color: C.muted }}>{new Date(i.day).getTime() >= weekAgo ? t('a.doctorCab.thisWeek') : t('a.doctorCab.earlier')}</span>
                    <ToneChip tone={toneOfRating(i.rating)} />
                    <CategoryChip category={i.category} />
                  </div>
                  <span style={{ fontSize: 16, fontWeight: 600 }}>{i.summary?.[lang] ?? ''}</span>
                  {i.id === null ? null : i.replied || sent.has(i.id) ? (
                    <span style={{ fontSize: 14, fontWeight: 600, color: C.ink }}>{t('a.doctorCab.replied')}</span>
                  ) : replyTo === i.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        void submitReply()
                      }}
                      style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                    >
                      <textarea
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder={t('a.doctorCab.replyPlaceholder')}
                        aria-label={t('a.doctorCab.reply')}
                        maxLength={1000}
                        rows={3}
                        style={{ width: '100%', boxSizing: 'border-box', padding: 12, borderRadius: 14, border: `1px solid ${C.line}`, background: C.white, color: C.ink, fontFamily: 'inherit', fontSize: 15, resize: 'vertical' }}
                      />
                      <span style={{ fontSize: 13, color: C.muted }}>{t('a.doctorCab.replyHint')}</span>
                      {replyFailed && (
                        <span role="alert" style={{ fontSize: 14, fontWeight: 600, color: C.crit }}>
                          {t('a.doctorCab.replyFailed')}
                        </span>
                      )}
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button type="submit" disabled={draft.trim().length < 2 || sending} style={{ ...greenButton, opacity: draft.trim().length < 2 || sending ? 0.55 : 1 }}>
                          {t('a.doctorCab.replySend')}
                        </button>
                        <button type="button" onClick={() => { setReplyTo(null); setDraft(''); setReplyFailed(false) }} style={pillButton}>
                          {t('a.doctorCab.replyCancel')}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button type="button" onClick={() => { setReplyTo(i.id); setDraft(''); setReplyFailed(false) }} style={{ ...pillButton, alignSelf: 'flex-start' }}>
                      {t('a.doctorCab.reply')}
                    </button>
                  )}
                </article>
              ))}
            </section>
          </>
        )}
      </div>
    </div>
  )
}
