import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { BadgeCheck, Plus, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AdminApiError, fetchProfile, saveProfile, type CardProfile } from '@/features/admin/adminApi'
import type { Profile } from '@/features/admin/useStaff'
import { C, glass, greenButton } from '@/features/admin/ui'
import { HospitalCard } from '../Hospitals'

const MAX_SERVICES = 8
const MAX_ABOUT = 600

const isHttpsOrEmpty = (v: string) => {
  if (!v.trim()) return true
  try {
    return new URL(v.trim()).protocol === 'https:'
  } catch {
    return false
  }
}
const isPhoneOrEmpty = (v: string) => !v.trim() || /^\+?[0-9][0-9 ()-]{6,20}$/.test(v.trim())

const field: CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  height: 48,
  padding: '0 16px',
  borderRadius: 14,
  border: `1px solid ${C.line}`,
  background: C.white,
  color: C.ink,
  fontFamily: 'inherit',
  fontSize: 16,
}

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string | false; children: ReactNode }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={{ fontSize: 14, fontWeight: 600 }}>{label}</span>
      {children}
      {error ? <span style={{ fontSize: 13, fontWeight: 600, color: C.crit }}>{error}</span> : hint && <span style={{ fontSize: 13, color: C.muted }}>{hint}</span>}
    </label>
  )
}

export function CardPage({ profile: staff, demo }: { profile: Profile; demo?: CardProfile }) {
  const { t, i18n } = useTranslation()
  const [pro, setPro] = useState<{ active: boolean; until: string | null } | null>(null)
  const [form, setForm] = useState<CardProfile | null>(null)
  const [saved, setSaved] = useState('')
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'failed' | 'loadFailed'>('idle')

  useEffect(() => {
    if (demo) {
      setPro({ active: true, until: new Date(Date.now() + 30 * 86400_000).toISOString() })
      setForm(demo)
      setSaved(JSON.stringify(demo))
      return
    }
    fetchProfile()
      .then((r) => {
        setPro({ active: r.pro, until: r.proUntil })
        setForm(r.profile)
        setSaved(JSON.stringify(r.profile))
      })
      .catch(() => setState('loadFailed'))
  }, [demo])

  const set = (patch: Partial<CardProfile>) => {
    setForm((f) => (f ? { ...f, ...patch } : f))
    setState('idle')
  }
  const setService = (i: number, patch: Partial<CardProfile['services'][number]>) =>
    form && set({ services: form.services.map((s, j) => (j === i ? { ...s, ...patch } : s)) })

  const locked = !pro?.active
  const badPhoto = form ? !isHttpsOrEmpty(form.photoUrl) : false
  const badBooking = form ? !isHttpsOrEmpty(form.bookingUrl) : false
  const badPhone = form ? !isPhoneOrEmpty(form.phone) : false
  const emptyService = form ? form.services.some((s) => !s.name.trim()) : false
  const valid = form !== null && !badPhoto && !badBooking && !badPhone && !emptyService
  const dirty = form !== null && JSON.stringify(form) !== saved

  const submit = async () => {
    if (!form || !valid || locked || state === 'saving') return
    setState('saving')
    try {
      const r = await saveProfile(form)
      setForm(r.profile)
      setSaved(JSON.stringify(r.profile))
      setState('saved')
    } catch (e) {
      if (e instanceof AdminApiError && e.code === 'pro_required') setPro({ active: false, until: pro?.until ?? null })
      setState('failed')
    }
  }

  const dateFmt = new Intl.DateTimeFormat(i18n.language === 'en' ? 'en-GB' : i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' })
  const h = staff.hospital
  const preview = form && {
    slug: 'preview',
    name: h?.name ?? '—',
    city: h?.city ?? '',
    district: h?.district ?? null,
    rating: null,
    count: 0,
    pro: true,
    card: { photoUrl: isHttpsOrEmpty(form.photoUrl) ? form.photoUrl.trim() : '', phone: form.phone, bookingUrl: form.bookingUrl, services: form.services.filter((s) => s.name.trim()).slice(0, 3) },
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <h1 style={{ margin: 0, fontSize: 40, fontWeight: 300, lineHeight: 1.15 }}>{t('a.card.title')}</h1>
        <span style={{ fontSize: 15, color: C.muted, maxWidth: 720 }}>{t('a.card.body')}</span>
      </div>

      {state === 'loadFailed' && (
        <span role="alert" style={{ fontSize: 15, fontWeight: 600, color: C.crit }}>
          {t('a.card.loadFailed')}
        </span>
      )}

      {pro && (
        <div style={{ ...glass, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12, background: pro.active ? 'var(--a-green-light)' : 'var(--a-glass)' }}>
          <BadgeCheck size={24} strokeWidth={1.75} color={pro.active ? C.green : C.muted} aria-hidden style={{ flex: 'none' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 16, fontWeight: 700 }}>
              {pro.active && pro.until ? t('a.card.active', { date: dateFmt.format(new Date(pro.until)) }) : t('a.card.inactive')}
            </span>
            <span style={{ fontSize: 14, color: C.muted }}>{pro.active ? t('a.card.activeHint') : t('a.card.inactiveHint')}</span>
          </div>
        </div>
      )}

      {form && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' }}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void submit()
            }}
            style={{ ...glass, flex: '2 1 460px', minWidth: 0, padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}
          >
            <fieldset disabled={locked} style={{ margin: 0, padding: 0, border: 'none', display: 'flex', flexDirection: 'column', gap: 18, opacity: locked ? 0.6 : 1 }}>
              <Field label={t('a.card.photo')} hint={t('a.card.photoHint')} error={badPhoto && t('a.card.badLink')}>
                <input type="url" inputMode="url" placeholder="https://" value={form.photoUrl} onChange={(e) => set({ photoUrl: e.target.value })} style={field} />
              </Field>
              <Field label={t('a.card.about')} hint={`${form.about.length} / ${MAX_ABOUT}`}>
                <textarea
                  rows={4}
                  maxLength={MAX_ABOUT}
                  value={form.about}
                  onChange={(e) => set({ about: e.target.value })}
                  style={{ ...field, height: 'auto', padding: '12px 16px', lineHeight: 1.5, resize: 'vertical' }}
                />
              </Field>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 18 }}>
                <Field label={t('a.card.phone')} error={badPhone && t('a.card.badPhone')}>
                  <input type="tel" inputMode="tel" placeholder="+998 71 200 00 00" maxLength={24} value={form.phone} onChange={(e) => set({ phone: e.target.value })} style={field} />
                </Field>
                <Field label={t('a.card.hours')}>
                  <input type="text" maxLength={80} placeholder={t('a.card.hoursPlaceholder')} value={form.hours} onChange={(e) => set({ hours: e.target.value })} style={field} />
                </Field>
              </div>
              <Field label={t('a.card.booking')} hint={t('a.card.bookingHint')} error={badBooking && t('a.card.badLink')}>
                <input type="url" inputMode="url" placeholder="https://" value={form.bookingUrl} onChange={(e) => set({ bookingUrl: e.target.value })} style={field} />
              </Field>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{t('a.card.services')}</span>
                <span style={{ fontSize: 13, color: C.muted }}>{t('a.card.servicesHint', { n: MAX_SERVICES })}</span>
                {form.services.map((s, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      aria-label={t('a.card.serviceName')}
                      placeholder={t('a.card.serviceName')}
                      maxLength={60}
                      value={s.name}
                      onChange={(e) => setService(i, { name: e.target.value })}
                      style={{ ...field, flex: '2 1 0', minWidth: 0 }}
                    />
                    <input
                      aria-label={t('a.card.servicePrice')}
                      placeholder={t('a.card.servicePrice')}
                      maxLength={30}
                      value={s.price}
                      onChange={(e) => setService(i, { price: e.target.value })}
                      style={{ ...field, flex: '1 1 0', minWidth: 0 }}
                    />
                    <button
                      type="button"
                      aria-label={t('a.card.removeService')}
                      onClick={() => set({ services: form.services.filter((_, j) => j !== i) })}
                      style={{ flex: 'none', width: 44, height: 44, borderRadius: 999, border: `1px solid ${C.line}`, background: C.white, color: C.ink, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    >
                      <X size={18} strokeWidth={2} aria-hidden />
                    </button>
                  </div>
                ))}
                {emptyService && <span style={{ fontSize: 13, fontWeight: 600, color: C.crit }}>{t('a.card.emptyService')}</span>}
                {form.services.length < MAX_SERVICES && (
                  <button
                    type="button"
                    onClick={() => set({ services: [...form.services, { name: '', price: '' }] })}
                    style={{ alignSelf: 'flex-start', height: 40, padding: '0 16px', borderRadius: 999, border: `1px dashed ${C.line}`, background: 'transparent', color: C.ink, fontFamily: 'inherit', fontSize: 15, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
                  >
                    <Plus size={16} strokeWidth={2} aria-hidden />
                    {t('a.card.addService')}
                  </button>
                )}
              </div>
            </fieldset>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <button type="submit" disabled={locked || !valid || !dirty || state === 'saving'} style={{ ...greenButton, height: 48, opacity: locked || !valid || !dirty || state === 'saving' ? 0.55 : 1 }}>
                {t('a.settings.save')}
              </button>
              {state === 'saved' && (
                <span role="status" style={{ fontSize: 15, fontWeight: 600, color: C.ink }}>
                  {t('a.settings.saved')}
                </span>
              )}
              {state === 'failed' && (
                <span role="alert" style={{ fontSize: 15, fontWeight: 600, color: C.crit }}>
                  {t('a.settings.failed')}
                </span>
              )}
            </div>
          </form>

          {preview && (
            <aside style={{ flex: '1 1 320px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10, position: 'sticky', top: 24 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: C.muted }}>{t('a.card.preview')}</span>
              <HospitalCard h={preview} preview />
            </aside>
          )}
        </div>
      )}
    </div>
  )
}
