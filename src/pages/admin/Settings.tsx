import { useEffect, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { getSupabase } from '@/lib/supabase'
import { saveSettings } from '@/features/admin/adminApi'
import { C, glass, greenButton } from '@/features/admin/ui'

const DEFAULTS = { chief_threshold: 5, director_threshold: 15 }

function validate(chief: number, director: number): boolean {
  return Number.isInteger(chief) && Number.isInteger(director) && chief >= 1 && chief <= 100 && director >= 2 && director <= 200 && director > chief
}

const input: CSSProperties = {
  width: 120,
  height: 52,
  boxSizing: 'border-box',
  padding: '0 16px',
  borderRadius: 14,
  border: `1px solid ${C.line}`,
  background: C.white,
  color: C.ink,
  fontFamily: 'inherit',
  fontSize: 24,
  fontVariantNumeric: 'tabular-nums',
}

export function SettingsPage({ hospitalId, demo }: { hospitalId: string; demo?: boolean }) {
  const { t } = useTranslation()
  const [saved, setSaved] = useState<{ chief: number; director: number } | null>(null)
  const [chief, setChief] = useState('')
  const [director, setDirector] = useState('')
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle')

  useEffect(() => {
    if (demo) {
      setSaved({ chief: DEFAULTS.chief_threshold, director: DEFAULTS.director_threshold })
      setChief(String(DEFAULTS.chief_threshold))
      setDirector(String(DEFAULTS.director_threshold))
      return
    }
    void getSupabase()
      .from('hospital_settings')
      .select('chief_threshold, director_threshold')
      .eq('hospital_id', hospitalId)
      .maybeSingle()
      .then(({ data }) => {
        const s = (data ?? DEFAULTS) as typeof DEFAULTS
        setSaved({ chief: s.chief_threshold, director: s.director_threshold })
        setChief(String(s.chief_threshold))
        setDirector(String(s.director_threshold))
      })
  }, [hospitalId, demo])

  const c = Number(chief)
  const d = Number(director)
  const valid = chief !== '' && director !== '' && validate(c, d)
  const dirty = saved !== null && (c !== saved.chief || d !== saved.director)

  const submit = async () => {
    if (!valid || state === 'saving') return
    setState('saving')
    try {
      await saveSettings(c, d)
      setSaved({ chief: c, director: d })
      setState('saved')
    } catch {
      setState('failed')
    }
  }

  const fields = [
    { id: 'chief', label: t('a.al.forChief'), value: chief, set: setChief },
    { id: 'director', label: t('a.al.forDirector'), value: director, set: setDirector },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h1 style={{ margin: 0, fontSize: 40, fontWeight: 300, lineHeight: 1.15 }}>{t('a.settings.title')}</h1>
      <span style={{ fontSize: 15, color: C.muted, maxWidth: 720 }}>{t('a.settings.body')}</span>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
        style={{ ...glass, padding: 24, display: 'flex', gap: 32, flexWrap: 'wrap', alignItems: 'flex-end' }}
      >
        {fields.map((f) => (
          <label key={f.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 14, color: C.muted }}>{f.label}</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={f.value}
              disabled={saved === null}
              onChange={(e) => {
                f.set(e.target.value)
                setState('idle')
              }}
              style={input}
            />
            <span style={{ fontSize: 13, color: C.muted }}>{t('a.settings.unit')}</span>
          </label>
        ))}
        <button type="submit" disabled={!valid || !dirty || state === 'saving'} style={{ ...greenButton, opacity: !valid || !dirty || state === 'saving' ? 0.55 : 1 }}>
          {t('a.settings.save')}
        </button>
      </form>
      {saved !== null && chief !== '' && director !== '' && !valid && (
        <span role="alert" style={{ fontSize: 15, fontWeight: 600, color: C.crit }}>
          {t('a.settings.invalid')}
        </span>
      )}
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
  )
}
