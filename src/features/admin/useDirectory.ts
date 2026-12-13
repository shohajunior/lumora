import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { localizeName } from '@/lib/localize'
import { getSupabase } from '@/lib/supabase'

// `raw*` is the name as stored (Uzbek). `name` / `position` are shown in the interface language.
export type Department = { id: string; name: string; rawName?: string }
export type Place = { id: string; name: string; template: string; department_id: string; rawName?: string }
export type Staff = { id: string; full_name: string; position: string; department_id: string | null; rawPosition?: string }
export type StaffRating = { staff_id: string; rating: number | null; counted_total: number; negative_30d: number }
export type Alert = { id: string; kind: string; staff_id: string | null; payload: { negative30d?: number }; read_at: string | null; created_at: string }

export type Directory = {
  departments: Map<string, Department>
  places: Map<string, Place>
  staff: Map<string, Staff>
  ratings: Map<string, StaffRating>
  alerts: Alert[]
}

const empty: Directory = { departments: new Map(), places: new Map(), staff: new Map(), ratings: new Map(), alerts: [] }

const byId = <T extends { id: string }>(rows: T[] | null) => new Map((rows ?? []).map((r) => [r.id, r]))

export function useDirectory(hospitalId: string): { dir: Directory; markAllRead: () => void } {
  const { i18n } = useTranslation()
  const [raw, setDir] = useState<Directory>(empty)
  const dir = useMemo<Directory>(
    () => ({
      ...raw,
      departments: new Map([...raw.departments].map(([k, v]) => [k, { ...v, name: localizeName(v.name, i18n.language as 'uz' | 'ru' | 'en'), rawName: v.name }])),
      places: new Map([...raw.places].map(([k, v]) => [k, { ...v, name: localizeName(v.name, i18n.language as 'uz' | 'ru' | 'en'), rawName: v.name }])),
      staff: new Map([...raw.staff].map(([k, v]) => [k, { ...v, position: localizeName(v.position, i18n.language as 'uz' | 'ru' | 'en'), rawPosition: v.position }])),
    }),
    [raw, i18n.language],
  )

  useEffect(() => {
    const supabase = getSupabase()
    let active = true
    void Promise.all([
      supabase.from('departments').select('id, name').eq('hospital_id', hospitalId),
      supabase.from('places').select('id, name, template, department_id'),
      supabase.from('staff').select('id, full_name, position, department_id').eq('hospital_id', hospitalId),
      supabase.from('staff_rating').select('staff_id, rating, counted_total, negative_30d'),
      supabase.from('alerts').select('id, kind, staff_id, payload, read_at, created_at').eq('hospital_id', hospitalId).order('created_at', { ascending: false }).limit(50),
    ]).then(([d, p, s, r, a]) => {
      if (!active) return
      const departments = byId(d.data as Department[] | null)
      const places = byId(((p.data ?? []) as Place[]).filter((x) => departments.has(x.department_id)))
      setDir({
        departments,
        places,
        staff: byId(s.data as Staff[] | null),
        ratings: new Map(((r.data ?? []) as StaffRating[]).map((x) => [x.staff_id, x])),
        alerts: (a.data ?? []) as Alert[],
      })
    })

    const channel = supabase
      .channel('alerts-feed')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'alerts' }, (payload) => {
        setDir((cur) => ({ ...cur, alerts: [payload.new as Alert, ...cur.alerts].slice(0, 50) }))
      })
      .subscribe()

    return () => {
      active = false
      void supabase.removeChannel(channel)
    }
  }, [hospitalId])

  const markAllRead = useCallback(() => {
    const ids = raw.alerts.filter((a) => !a.read_at).map((a) => a.id)
    if (!ids.length) return
    const at = new Date().toISOString()
    setDir((cur) => ({ ...cur, alerts: cur.alerts.map((a) => (a.read_at ? a : { ...a, read_at: at })) }))
    void getSupabase().from('alerts').update({ read_at: at }).in('id', ids)
  }, [raw.alerts])

  return { dir, markAllRead }
}

export function departmentOf(dir: Directory, row: { place_id: string | null; staff_id: string | null }): string | null {
  if (row.staff_id) {
    const s = dir.staff.get(row.staff_id)
    if (s?.department_id) return s.department_id
  }
  if (row.place_id) return dir.places.get(row.place_id)?.department_id ?? null
  return null
}

export function whereLabel(dir: Directory, row: { place_id: string | null; staff_id: string | null }): string {
  const dep = departmentOf(dir, row)
  const depName = dep ? dir.departments.get(dep)?.name : undefined
  if (row.staff_id) {
    const s = dir.staff.get(row.staff_id)
    return [s?.full_name, depName].filter(Boolean).join(' · ')
  }
  const place = row.place_id ? dir.places.get(row.place_id)?.name : undefined
  return [depName, place].filter(Boolean).join(' · ')
}
